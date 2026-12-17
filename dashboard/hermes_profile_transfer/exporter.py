"""Selective profile export into .tar.gz or .zip archives."""

from __future__ import annotations

import os
import re
import shutil
import tempfile
import time
from contextlib import suppress
from pathlib import Path

from . import paths
from .archive import build_archive, manifest_for
from .categories import walk_profile
from .constants import CATEGORIES, FORMAT_EXTENSIONS, SECRET_CATEGORY, VERSION
from .errors import error
from .profiles import get_profile, profile_dir_for
from .redact import redact_text, should_redact

_WINDOWS_RESERVED = {
    "CON",
    "PRN",
    "AUX",
    "NUL",
    *(f"COM{i}" for i in range(1, 10)),
    *(f"LPT{i}" for i in range(1, 10)),
}


def selected_categories(value) -> tuple[set[str], dict[str, bool]]:
    """Normalize a dict or list of category ids into a full boolean map."""
    if isinstance(value, dict):
        mapping = {str(key): bool(enabled) for key, enabled in value.items()}
    elif isinstance(value, (list, tuple)):
        mapping = {str(key): True for key in value}
    elif value is None:
        mapping = {}
    else:
        raise error("bad_request", field="categories")
    unknown = [key for key in mapping if key not in CATEGORIES]
    if unknown:
        raise error("bad_request", field="categories", reason=", ".join(sorted(unknown)))
    full = {category: bool(mapping.get(category, False)) for category in CATEGORIES}
    selected = {category for category, enabled in full.items() if enabled}
    return selected, full


def sanitize_stem(value: str, *, max_length: int = 80) -> str:
    cleaned = re.sub(r"[^\w.-]+", "-", str(value or ""), flags=re.UNICODE).strip(".-")
    cleaned = re.sub(r"-{2,}", "-", cleaned)[:max_length].strip(".-")
    if not cleaned or cleaned.upper() in _WINDOWS_RESERVED:
        return ""
    return cleaned


def _unique_destination(directory: Path, stem: str, extension: str) -> Path:
    candidate = directory / f"{stem}{extension}"
    if not candidate.exists():
        return candidate
    for index in range(2, 1000):
        candidate = directory / f"{stem}-{index}{extension}"
        if not candidate.exists():
            return candidate
    raise error("export_failed", reason="could not choose a unique file name")


def resolve_destination_dir(root: Path | str | None, destination: str | None) -> Path:
    if destination is None or not str(destination).strip():
        return paths.exports_dir(root)
    raw = str(destination).strip()
    candidate = Path(os.path.expanduser(os.path.expandvars(raw)))
    if not candidate.is_absolute():
        raise error("destination_invalid", reason="path must be absolute")
    try:
        resolved = candidate.resolve(strict=False)
    except OSError as exc:
        raise error("destination_invalid", reason=str(exc)) from exc
    root_path = paths._root(root).resolve(strict=False)
    profiles_root = paths.profiles_root(root).resolve(strict=False)
    for blocked in (root_path, profiles_root):
        try:
            resolved.relative_to(blocked)
        except ValueError:
            continue
        raise error("destination_invalid", reason="choose a folder outside Hermes profiles")
    if resolved.exists() and not resolved.is_dir():
        raise error("destination_invalid", reason="target is not a directory")
    try:
        resolved.mkdir(parents=True, exist_ok=True)
    except OSError as exc:
        raise error("destination_invalid", reason=str(exc)) from exc
    if resolved.is_symlink():
        raise error("destination_invalid", reason="target is a symlink")
    return resolved


def _stage_profile(
    staging_root: Path, name: str, directory: Path, *, is_default: bool, selected: set[str]
) -> dict:
    target_root = staging_root / name
    target_root.mkdir(parents=True, exist_ok=True)
    include_secrets = SECRET_CATEGORY in selected
    stats = {category: {"files": 0, "bytes": 0} for category in selected}
    redacted_files = 0
    for entry in walk_profile(directory, is_default_root=is_default):
        if entry.category not in selected:
            continue
        target = target_root.joinpath(*entry.rel_parts)
        target.parent.mkdir(parents=True, exist_ok=True)
        if not include_secrets and should_redact(entry.path):
            try:
                text = entry.path.read_text(encoding="utf-8-sig")
            except (UnicodeDecodeError, OSError):
                shutil.copyfile(entry.path, target)
            else:
                redacted = redact_text(text)
                if redacted != text:
                    redacted_files += 1
                target.write_text(redacted, encoding="utf-8")
        else:
            shutil.copyfile(entry.path, target)
        with suppress(OSError):
            os.chmod(target, 0o600)
        size = target.stat().st_size
        stats[entry.category]["files"] += 1
        stats[entry.category]["bytes"] += size
    files = sum(item["files"] for item in stats.values())
    total_bytes = sum(item["bytes"] for item in stats.values())
    return {
        "files": files,
        "bytes": total_bytes,
        "categories": stats,
        "redactedFiles": redacted_files,
        "hasSecrets": bool(include_secrets and stats.get(SECRET_CATEGORY, {}).get("files", 0)),
    }


def export_profiles(
    root: Path | str | None,
    *,
    profile_names: list[str],
    selected: set[str],
    full_categories: dict[str, bool],
    fmt: str,
    file_name: str | None = None,
    destination: str | None = None,
    confirm_secrets: bool = False,
) -> dict:
    if not profile_names:
        raise error("export_no_profiles", status=400)
    if not selected:
        raise error("export_no_categories", status=400)
    if fmt not in FORMAT_EXTENSIONS:
        raise error("format_unsupported", status=400, reason=str(fmt))
    if SECRET_CATEGORY in selected and not confirm_secrets:
        raise error("secrets_confirmation_required", status=400)

    unique_names: list[str] = []
    for raw_name in profile_names:
        info = get_profile(root, str(raw_name))
        if info["name"] not in unique_names:
            unique_names.append(info["name"])

    destination_dir = resolve_destination_dir(root, destination)
    extension = FORMAT_EXTENSIONS[fmt]
    timestamp = time.strftime("%Y%m%d-%H%M%S")
    if file_name and str(file_name).strip():
        requested = Path(str(file_name).strip()).name
        lower = requested.lower()
        for suffix in (".tar.gz", ".tgz", ".zip", ".tar", ".gz"):
            if lower.endswith(suffix):
                requested = requested[: -len(suffix)]
                break
        stem = sanitize_stem(requested)
        if not stem:
            raise error("bad_request", status=400, field="fileName")
    elif len(unique_names) == 1:
        stem = sanitize_stem(unique_names[0]) or "profile"
        stem = f"{stem}-{timestamp}"
    else:
        stem = f"hermes-profiles-{timestamp}"
    output = _unique_destination(destination_dir, stem, extension)

    profiles_meta: list[dict] = []
    warnings: list[dict] = []
    started = time.monotonic()
    with tempfile.TemporaryDirectory(prefix="hpt-export-") as tmp:
        staging_root = Path(tmp)
        top_entries: list[str] = []
        for name in unique_names:
            info = get_profile(root, name)
            directory = profile_dir_for(root, name)
            staged = _stage_profile(
                staging_root,
                name,
                directory,
                is_default=info["isDefault"],
                selected=selected,
            )
            if staged["files"] == 0:
                warnings.append({"code": "profile_empty", "profile": name})
                continue
            top_entries.append(name)
            profiles_meta.append(
                {
                    "name": name,
                    "displayName": info.get("displayName") or name,
                    "description": info.get("description") or "",
                    "sectionId": info.get("sectionId") or "",
                    "sectionName": info.get("sectionName") or "",
                    "categories": sorted(selected),
                    "files": staged["files"],
                    "bytes": staged["bytes"],
                    "categoryStats": staged["categories"],
                    "hasSecrets": staged["hasSecrets"],
                    "redacted": SECRET_CATEGORY not in selected,
                    "redactedFiles": staged["redactedFiles"],
                }
            )
        if not top_entries:
            raise error("export_empty", status=400)
        manifest = manifest_for(
            profiles=profiles_meta,
            categories=full_categories,
            has_secrets=any(item["hasSecrets"] for item in profiles_meta),
            redacted=SECRET_CATEGORY not in selected,
            app_version=VERSION,
        )
        try:
            build_archive(fmt, staging_root, top_entries, manifest, output)
        except OSError as exc:
            raise error("export_failed", status=500, reason=str(exc)) from exc
        except Exception as exc:
            if getattr(exc, "code", None):
                raise
            raise error("export_failed", status=500, reason=str(exc)) from exc

    size_bytes = output.stat().st_size if output.exists() else 0
    return {
        "ok": True,
        "archive": str(output),
        "fileName": output.name,
        "format": fmt,
        "sizeBytes": size_bytes,
        "profiles": profiles_meta,
        "categories": sorted(selected),
        "hasSecrets": any(item["hasSecrets"] for item in profiles_meta),
        "redacted": SECRET_CATEGORY not in selected,
        "warnings": warnings,
        "durationMs": int((time.monotonic() - started) * 1000),
    }
