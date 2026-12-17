"""Inspect and import profiles from archives into new Hermes profiles."""

from __future__ import annotations

import os
import secrets
import shutil
import tempfile
from contextlib import suppress
from pathlib import Path

from . import paths
from .archive import extract_selected, inspect_structure, iter_members, normalize_parts, read_manifest
from .categories import has_identity_marker
from .constants import CATEGORIES, SECRET_CATEGORY
from .errors import PluginError, error
from .profiles import profile_dir_for, profile_exists, suggest_target_name, validate_name


def inspect_archive(root: Path | str | None, archive_path: Path, fmt: str) -> dict:
    archive_path = Path(archive_path)
    if not archive_path.is_file():
        raise error("archive_not_found", status=404)
    manifest = read_manifest(archive_path, fmt)
    listing = inspect_structure(archive_path, fmt, manifest)
    if not listing["profiles"]:
        raise error("archive_invalid", status=400, reason="no profile directories found")
    for profile in listing["profiles"]:
        source = profile["sourceName"]
        profile["validName"] = bool(source and source != "default" and _valid_safe_name(source))
        suggested = suggest_target_name(root, source)
        profile["suggestedName"] = suggested
        profile["targetExists"] = profile_exists(root, source) if profile["validName"] else True
    return listing


def _valid_safe_name(name: str) -> bool:
    try:
        validate_name(name, allow_default=False)
    except PluginError:
        return False
    return True


def _seed_identity(profile_stage: Path, target: str) -> bool:
    if has_identity_marker(profile_stage):
        return False
    profile_stage.mkdir(parents=True, exist_ok=True)
    (profile_stage / "profile.yaml").write_text(f'display_name: "{target}"\n', encoding="utf-8")
    return True


def _notify_hermes(root: Path | str | None, imported_names: list[str]) -> list[str]:
    warnings: list[str] = []
    if not imported_names:
        return warnings
    try:
        from hermes_cli import profiles as hermes_profiles
    except Exception:  # noqa: BLE001 - hermes_cli is optional in tests and older hosts
        return warnings
    for name in imported_names:
        try:
            collision = hermes_profiles.check_alias_collision(name)
            if not collision:
                hermes_profiles.create_wrapper_script(name)
        except Exception:  # noqa: BLE001 - wrapper creation is best-effort
            warnings.append("hermes_notify_failed")
            break
        try:
            notify = getattr(hermes_profiles, "_notify_multiplexer", None)
            if callable(notify):
                notify(name)
        except Exception:  # noqa: BLE001 - multiplexer refresh is best-effort
            warnings.append("hermes_notify_failed")
    return sorted(set(warnings))


def parse_selections(raw) -> list[dict]:
    if not isinstance(raw, list) or not raw:
        raise error("import_no_profiles", status=400)
    parsed: list[dict] = []
    seen_targets: set[str] = set()
    for item in raw:
        if not isinstance(item, dict):
            raise error("bad_request", status=400, field="selections")
        source = item.get("source")
        if not isinstance(source, str) or not source.strip():
            raise error("bad_request", status=400, field="selections")
        source = source.strip()
        target_raw = item.get("target")
        if not isinstance(target_raw, str) or not target_raw.strip():
            target_raw = source
        target = validate_name(target_raw, allow_default=False)
        if target in seen_targets:
            raise error("profile_exists", status=409, profile=target)
        seen_targets.add(target)
        cats_raw = item.get("categories")
        if isinstance(cats_raw, dict):
            cats = {str(k) for k, v in cats_raw.items() if v}
        elif isinstance(cats_raw, list):
            cats = {str(v) for v in cats_raw}
        elif cats_raw is None:
            cats = None
        else:
            raise error("bad_request", status=400, field="categories")
        if cats is not None:
            unknown = [c for c in cats if c not in CATEGORIES]
            if unknown:
                raise error("bad_request", status=400, field="categories", reason=", ".join(sorted(unknown)))
            if not cats:
                raise error("import_no_categories", status=400)
        parsed.append({"source": source, "target": target, "categories": cats})
    return parsed


def apply_import(
    root: Path | str | None,
    archive_path: Path,
    fmt: str,
    selections: list[dict],
    *,
    confirm_secrets: bool = False,
    default_categories: set[str] | None = None,
) -> dict:
    archive_path = Path(archive_path)
    if not archive_path.is_file():
        raise error("archive_not_found", status=404)
    manifest = read_manifest(archive_path, fmt)
    listing = inspect_structure(archive_path, fmt, manifest)
    available = {profile["sourceName"]: profile for profile in listing["profiles"]}

    # Validate every selection before touching the profile store.
    planned: list[dict] = []
    seen_targets: set[str] = set()
    for selection in selections:
        source = selection["source"]
        if source not in available:
            raise error("import_profile_missing", status=404, profile=source)
        target = validate_name(selection["target"], allow_default=False)
        if target in seen_targets:
            raise error("profile_exists", status=409, profile=target)
        seen_targets.add(target)
        final_dir = profile_dir_for(root, target, allow_default=False)
        if final_dir.exists() or profile_exists(root, target):
            raise error("profile_exists", status=409, profile=target)
        present = {
            category for category, stat in available[source]["categories"].items() if stat.get("files", 0) > 0
        }
        categories = selection.get("categories")
        if categories is None:
            categories = (
                set(default_categories)
                if default_categories is not None
                else set(present - {SECRET_CATEGORY})
            )
        else:
            categories = set(categories)
        categories &= present
        if not categories:
            raise error("import_no_categories", status=400, profile=source)
        if SECRET_CATEGORY in categories and not confirm_secrets:
            raise error("secrets_confirmation_required", status=400)
        planned.append(
            {
                "source": source,
                "target": target,
                "categories": categories,
                "finalDir": final_dir,
            }
        )

    root_path = paths._root(root)
    profiles_root = paths.profiles_root(root_path)
    profiles_root.mkdir(parents=True, exist_ok=True)
    staging_root = Path(
        tempfile.mkdtemp(prefix=f".hpt-import-{secrets.token_hex(4)}-", dir=str(profiles_root))
    )
    moved: list[Path] = []
    results: list[dict] = []
    warnings_all: list[str] = []
    try:
        for item in planned:
            extracted = extract_selected(
                archive_path,
                fmt,
                source_name=item["source"],
                target_name=item["target"],
                categories=item["categories"],
                destination=staging_root,
            )
            if extracted["files"] == 0:
                raise error("import_empty", status=400, profile=item["target"])
            stage_dir = staging_root / item["target"]
            seeded = _seed_identity(stage_dir, item["target"])
            item_warnings = []
            if seeded:
                item_warnings.append("identity_seeded")
            results.append(
                {
                    "name": item["target"],
                    "source": item["source"],
                    "path": str(item["finalDir"]),
                    "files": extracted["files"],
                    "bytes": extracted["bytes"],
                    "categories": sorted(item["categories"]),
                    "warnings": item_warnings,
                    "seededIdentity": seeded,
                }
            )

        for result, item in zip(results, planned):
            stage_dir = staging_root / item["target"]
            if item["finalDir"].exists():
                raise error("profile_exists", status=409, profile=item["target"])
            os.rename(stage_dir, item["finalDir"])
            moved.append(item["finalDir"])
        notify_warnings = _notify_hermes(root_path, [result["name"] for result in results])
        warnings_all.extend(notify_warnings)
        for result in results:
            warnings_all.extend(result["warnings"])
    except PluginError:
        for path in moved:
            with suppress(OSError):
                shutil.rmtree(path, ignore_errors=True)
        raise
    except Exception as exc:
        for path in moved:
            with suppress(OSError):
                shutil.rmtree(path, ignore_errors=True)
        raise error("import_failed", status=500, reason=str(exc)) from exc
    finally:
        shutil.rmtree(staging_root, ignore_errors=True)

    return {
        "ok": True,
        "imported": results,
        "profiles": [result["name"] for result in results],
        "warnings": sorted(set(warnings_all)),
    }


def verify_archive_readable(archive_path: Path, fmt: str) -> int:
    """Quick structural pass used before storing an inspection token."""
    count = 0
    for member in iter_members(archive_path, fmt):
        normalize_parts(member.name)
        count += 1
    return count
