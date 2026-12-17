"""Archive writers/readers for profile transfer (.tar.gz and .zip)."""

from __future__ import annotations

import io
import json
import os
import shutil
import stat
import tarfile
import tempfile
import time
import zipfile
from contextlib import suppress
from dataclasses import dataclass
from pathlib import Path, PurePosixPath, PureWindowsPath

from .categories import (
    category_for_entry,
    category_for_path,
    empty_stats,
    is_junk_name,
)
from .constants import (
    FORMAT_EXTENSIONS,
    MANIFEST_FORMAT_VERSION,
    MANIFEST_NAME,
    MAX_EXTRACTED_BYTES,
    MAX_MANIFEST_BYTES,
    MAX_MEMBERS,
    MAX_PROFILE_META_BYTES,
)
from .errors import PluginError, error, short_reason
from .profiles import parse_profile_meta_text


@dataclass(frozen=True)
class ArchiveMember:
    name: str
    parts: tuple[str, ...]
    size: int
    is_dir: bool


def detect_format(name: str) -> str:
    lower = str(name or "").strip().lower()
    if lower.endswith((".tar.gz", ".tgz")):
        return "tar.gz"
    if lower.endswith(".zip"):
        return "zip"
    raise error("format_unsupported", status=400, reason=short_reason(name))


def normalize_parts(member_name: str) -> tuple[str, ...]:
    """Validate and split an archive member path; reject escapes and absolute paths."""
    if not isinstance(member_name, str) or not member_name:
        raise error("archive_unsafe", reason="empty member name")
    normalized = member_name.replace("\\", "/")
    posix_path = PurePosixPath(normalized)
    windows_path = PureWindowsPath(member_name)
    parts = tuple(part for part in posix_path.parts if part not in {"", "."})
    if (
        posix_path.is_absolute()
        or windows_path.is_absolute()
        or windows_path.drive
        or not parts
        or ".." in parts
    ):
        raise error("archive_unsafe", reason=short_reason(member_name))
    return parts


def _iter_tar(archive_path: Path):
    try:
        with tarfile.open(archive_path, "r:gz") as tf:
            for member in tf.getmembers():
                parts = normalize_parts(member.name)
                if member.isdir():
                    yield ArchiveMember("/".join(parts), parts, 0, True)
                    continue
                if not member.isfile():
                    raise error("archive_unsafe", reason=f"unsupported entry type: {member.name}")
                yield ArchiveMember("/".join(parts), parts, max(0, int(member.size)), False)
    except PluginError:
        raise
    except (tarfile.TarError, OSError, EOFError, ValueError) as exc:
        raise error("archive_invalid", reason=short_reason(exc)) from exc


def _iter_zip(archive_path: Path):
    try:
        with zipfile.ZipFile(archive_path) as zf:
            for info in zf.infolist():
                parts = normalize_parts(info.filename)
                mode = info.external_attr >> 16
                if mode and stat.S_ISLNK(mode):
                    raise error("archive_unsafe", reason=f"symlink entry: {info.filename}")
                if info.flag_bits & 0x1:
                    raise error("archive_invalid", reason="encrypted zip entry")
                is_dir = info.is_dir() or info.filename.endswith("/")
                yield ArchiveMember("/".join(parts), parts, max(0, int(info.file_size)), is_dir)
    except PluginError:
        raise
    except (zipfile.BadZipFile, OSError, EOFError, ValueError) as exc:
        raise error("archive_invalid", reason=short_reason(exc)) from exc


def iter_members(archive_path: Path, fmt: str):
    """Yield bounded archive members, rejecting unsafe entries and oversized archives."""
    iterator = _iter_tar(Path(archive_path)) if fmt == "tar.gz" else _iter_zip(Path(archive_path))
    total_bytes = 0
    for count, member in enumerate(iterator, start=1):
        if count > MAX_MEMBERS:
            raise error("archive_too_many_files", limit=MAX_MEMBERS)
        total_bytes += member.size
        if total_bytes > MAX_EXTRACTED_BYTES:
            raise error("archive_too_large", limit=MAX_EXTRACTED_BYTES)
        yield member


def _read_member_bytes(archive_path: Path, fmt: str, wanted: str, limit: int) -> bytes | None:
    try:
        if fmt == "tar.gz":
            with tarfile.open(archive_path, "r:gz") as tf:
                for member in tf.getmembers():
                    if member.isfile() and "/".join(normalize_parts(member.name)) == wanted:
                        if member.size > limit:
                            return None
                        extracted = tf.extractfile(member)
                        if extracted is None:
                            return None
                        with extracted:
                            return extracted.read(limit + 1)
            return None
        with zipfile.ZipFile(archive_path) as zf:
            for info in zf.infolist():
                if info.is_dir():
                    continue
                if "/".join(normalize_parts(info.filename)) == wanted:
                    if info.file_size > limit:
                        return None
                    with zf.open(info) as handle:
                        return handle.read(limit + 1)
            return None
    except PluginError:
        raise
    except (tarfile.TarError, zipfile.BadZipFile, OSError, EOFError, ValueError) as exc:
        raise error("archive_invalid", reason=short_reason(exc)) from exc


def read_manifest(archive_path: Path, fmt: str) -> dict | None:
    raw = _read_member_bytes(archive_path, fmt, MANIFEST_NAME, MAX_MANIFEST_BYTES)
    if raw is None or len(raw) > MAX_MANIFEST_BYTES:
        return None
    try:
        data = json.loads(raw.decode("utf-8-sig"))
    except (UnicodeDecodeError, ValueError):
        return None
    if not isinstance(data, dict):
        return None
    if data.get("generator") not in {None, "hermes-profile-transfer"}:
        return None
    return data


def inspect_structure(archive_path: Path, fmt: str, manifest: dict | None) -> dict:
    """Summarise profiles, categories, file counts and sizes inside an archive."""
    manifest_profiles: dict[str, dict] = {}
    if isinstance(manifest, dict) and isinstance(manifest.get("profiles"), list):
        for item in manifest["profiles"]:
            if isinstance(item, dict) and isinstance(item.get("name"), str):
                manifest_profiles[item["name"]] = item

    profiles: dict[str, dict] = {}
    files_total = 0
    bytes_total = 0
    for member in iter_members(archive_path, fmt):
        if member.is_dir:
            if len(member.parts) >= 2:
                profiles.setdefault(
                    member.parts[0],
                    {
                        "sourceName": member.parts[0],
                        "files": 0,
                        "bytes": 0,
                        "categories": empty_stats(),
                        "hasSecrets": False,
                    },
                )
            continue
        if len(member.parts) < 2:
            # Root-level file (our manifest or a native archive README).
            continue
        top_name = member.parts[0]
        rel = member.parts[1:]
        if is_junk_name(rel[-1]):
            continue
        top_category = category_for_entry(rel[0], is_default_root=False)
        category = category_for_path(rel, top_category)
        if category is None:
            continue
        profile = profiles.setdefault(
            top_name,
            {
                "sourceName": top_name,
                "files": 0,
                "bytes": 0,
                "categories": empty_stats(),
                "hasSecrets": False,
            },
        )
        bucket = profile["categories"].setdefault(category, {"files": 0, "bytes": 0})
        bucket["files"] += 1
        bucket["bytes"] += member.size
        profile["files"] += 1
        profile["bytes"] += member.size
        files_total += 1
        bytes_total += member.size
        if category == "secrets":
            profile["hasSecrets"] = True

    for name, profile in profiles.items():
        meta = manifest_profiles.get(name, {})
        display_name = str(meta.get("displayName") or "").strip()
        description = str(meta.get("description") or "").strip()
        section_id = str(meta.get("sectionId") or "").strip()
        section_name = str(meta.get("sectionName") or "").strip()
        if not (display_name and description and section_id and section_name):
            raw = _read_member_bytes(
                archive_path, fmt, f"{name}/profile.yaml", MAX_PROFILE_META_BYTES
            )
            if raw is not None and len(raw) <= MAX_PROFILE_META_BYTES:
                try:
                    parsed = parse_profile_meta_text(raw.decode("utf-8-sig"))
                except UnicodeDecodeError:
                    parsed = {}
                if not display_name:
                    display_name = parsed.get("display_name", "")
                if not description:
                    description = parsed.get("description", "")
                if not section_id:
                    section_id = parsed.get("section_id", "")
                if not section_name:
                    section_name = parsed.get("section_name", "")
        profile["displayName"] = display_name or name
        profile["description"] = description
        profile["sectionId"] = section_id
        profile["sectionName"] = section_name
        profile["manifestCategories"] = meta.get("categories")
        profile["manifestRedacted"] = meta.get("redacted")

    return {
        "profiles": sorted(profiles.values(), key=lambda item: item["sourceName"]),
        "totalFiles": files_total,
        "totalBytes": bytes_total,
        "hasSecrets": any(item["hasSecrets"] for item in profiles.values()),
        "manifest": manifest,
    }


def _tar_info_dir(name: str) -> tarfile.TarInfo:
    info = tarfile.TarInfo(name)
    info.type = tarfile.DIRTYPE
    info.mode = 0o755
    info.mtime = int(time.time())
    return info


def _tar_info_file(name: str, data: bytes) -> tarfile.TarInfo:
    info = tarfile.TarInfo(name)
    info.size = len(data)
    info.mode = 0o644
    info.mtime = int(time.time())
    return info


def build_archive(
    fmt: str,
    staging_root: Path,
    top_entries: list[str],
    manifest: dict,
    destination: Path,
) -> Path:
    """Write a complete archive atomically to *destination*."""
    if fmt not in FORMAT_EXTENSIONS:
        raise error("format_unsupported", status=400, reason=short_reason(fmt))
    destination = Path(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)
    fd, tmp_name = tempfile.mkstemp(
        prefix=f".{destination.name}.", suffix=".tmp", dir=str(destination.parent)
    )
    os.close(fd)
    tmp_path = Path(tmp_name)
    manifest_bytes = json.dumps(manifest, ensure_ascii=False, indent=1).encode("utf-8")
    try:
        if fmt == "tar.gz":
            with tarfile.open(tmp_path, "w:gz", format=tarfile.GNU_FORMAT) as tf:
                tf.addfile(_tar_info_file(MANIFEST_NAME, manifest_bytes), io.BytesIO(manifest_bytes))
                for top in sorted(top_entries):
                    base = Path(staging_root) / top
                    if not base.is_dir():
                        continue
                    tf.addfile(_tar_info_dir(top))
                    for path in sorted(
                        base.rglob("*"), key=lambda item: item.relative_to(staging_root).as_posix()
                    ):
                        if path.is_symlink():
                            continue
                        arcname = path.relative_to(staging_root).as_posix()
                        if path.is_dir():
                            tf.addfile(_tar_info_dir(arcname))
                        elif path.is_file():
                            info = tarfile.TarInfo(arcname)
                            info.size = path.stat().st_size
                            info.mode = 0o644
                            info.mtime = int(path.stat().st_mtime)
                            with open(path, "rb") as fh:
                                tf.addfile(info, fh)
        else:
            with zipfile.ZipFile(tmp_path, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
                zf.writestr(MANIFEST_NAME, manifest_bytes)
                for top in sorted(top_entries):
                    base = Path(staging_root) / top
                    if not base.is_dir():
                        continue
                    for path in sorted(
                        base.rglob("*"), key=lambda item: item.relative_to(staging_root).as_posix()
                    ):
                        if path.is_symlink():
                            continue
                        arcname = path.relative_to(staging_root).as_posix()
                        if path.is_dir():
                            zf.writestr(zipfile.ZipInfo(arcname + "/"), b"")
                        elif path.is_file():
                            zf.write(path, arcname)
        with suppress(OSError):
            os.chmod(tmp_path, 0o600)
        os.replace(tmp_path, destination)
    except Exception:
        with suppress(OSError):
            tmp_path.unlink(missing_ok=True)
        raise
    return destination


def _safe_target(destination: Path, parts: tuple[str, ...]) -> Path:
    base = Path(destination).resolve()
    target = Path(destination).joinpath(*parts)
    resolved = target.resolve(strict=False)
    try:
        resolved.relative_to(base)
    except ValueError as exc:
        raise error("archive_unsafe", reason="/".join(parts)) from exc
    return target


def extract_selected(
    archive_path: Path,
    fmt: str,
    *,
    source_name: str,
    target_name: str,
    categories: set[str],
    destination: Path,
) -> dict:
    """Extract one profile's selected categories into ``destination/target_name``.

    Only regular files are written; symlinks and special entries were rejected by
    :func:`iter_members`. Runtime entries and credential paths outside the selected
    ``secrets`` category are skipped.
    """
    archive_path = Path(archive_path)
    destination = Path(destination)
    destination.mkdir(parents=True, exist_ok=True)
    stats = empty_stats()
    files = 0
    total_bytes = 0

    def wanted(rel: tuple[str, ...]) -> str | None:
        if not rel or is_junk_name(rel[-1]):
            return None
        top_category = category_for_entry(rel[0], is_default_root=False)
        category = category_for_path(rel, top_category)
        if category is None or category not in categories:
            return None
        return category

    if fmt == "tar.gz":
        try:
            with tarfile.open(archive_path, "r:gz") as tf:
                for member in tf.getmembers():
                    if not member.isfile():
                        continue
                    parts = normalize_parts(member.name)
                    if parts[0] != source_name or len(parts) < 2:
                        continue
                    rel = parts[1:]
                    category = wanted(rel)
                    if category is None:
                        continue
                    total_bytes += member.size
                    if total_bytes > MAX_EXTRACTED_BYTES:
                        raise error("archive_too_large", limit=MAX_EXTRACTED_BYTES)
                    target = _safe_target(destination, (target_name, *rel))
                    target.parent.mkdir(parents=True, exist_ok=True)
                    extracted = tf.extractfile(member)
                    if extracted is None:
                        continue
                    with extracted, open(target, "wb") as out:
                        shutil.copyfileobj(extracted, out)
                    with suppress(OSError):
                        os.chmod(target, (member.mode & 0o755) | 0o600)
                    files += 1
                    stats[category]["files"] += 1
                    stats[category]["bytes"] += member.size
        except PluginError:
            raise
        except (tarfile.TarError, OSError, EOFError, ValueError) as exc:
            raise error("archive_invalid", reason=short_reason(exc)) from exc
    else:
        try:
            with zipfile.ZipFile(archive_path) as zf:
                for info in zf.infolist():
                    if info.is_dir():
                        continue
                    parts = normalize_parts(info.filename)
                    if parts[0] != source_name or len(parts) < 2:
                        continue
                    rel = parts[1:]
                    category = wanted(rel)
                    if category is None:
                        continue
                    total_bytes += info.file_size
                    if total_bytes > MAX_EXTRACTED_BYTES:
                        raise error("archive_too_large", limit=MAX_EXTRACTED_BYTES)
                    target = _safe_target(destination, (target_name, *rel))
                    target.parent.mkdir(parents=True, exist_ok=True)
                    with zf.open(info) as src, open(target, "wb") as out:
                        shutil.copyfileobj(src, out)
                    with suppress(OSError):
                        os.chmod(target, 0o600)
                    files += 1
                    stats[category]["files"] += 1
                    stats[category]["bytes"] += info.file_size
        except PluginError:
            raise
        except (zipfile.BadZipFile, OSError, EOFError, ValueError) as exc:
            raise error("archive_invalid", reason=short_reason(exc)) from exc

    return {"files": files, "bytes": total_bytes, "categories": stats}


def manifest_for(
    *,
    profiles: list[dict],
    categories: dict[str, bool],
    has_secrets: bool,
    redacted: bool,
    app_version: str | None = None,
) -> dict:
    data = {
        "format": MANIFEST_FORMAT_VERSION,
        "generator": "hermes-profile-transfer",
        "version": app_version,
        "createdAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "categories": sorted(key for key, enabled in categories.items() if enabled),
        "hasSecrets": bool(has_secrets),
        "redacted": bool(redacted),
        "profiles": profiles,
    }
    return data
