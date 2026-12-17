"""Discover and describe Hermes profiles."""

from __future__ import annotations

import re
from pathlib import Path

from . import paths
from .categories import has_identity_marker, scan_categories
from .constants import (
    IDENTITY_MARKERS,
    MAX_PROFILE_META_BYTES,
    PROFILE_ID_RE,
    RESERVED_PROFILE_NAMES,
)
from .errors import PluginError, error

_YAML_LINE = re.compile(r"^(?P<key>[A-Za-z0-9_-]+)\s*:\s*(?P<value>.*)$")


def normalize_name(name: str) -> str:
    if not isinstance(name, str):
        raise error("profile_invalid_name", field="profile")
    stripped = name.strip()
    if not stripped:
        raise error("profile_invalid_name", field="profile")
    if stripped.casefold() == "default":
        return "default"
    return stripped.lower()


def validate_name(name: str, *, allow_default: bool = True) -> str:
    canon = normalize_name(name)
    if canon == "default":
        if allow_default:
            return canon
        raise error("profile_reserved", reason="default")
    if not PROFILE_ID_RE.match(canon):
        raise error(
            "profile_invalid_name",
            field="profile",
            reason="lowercase letters, numbers, dashes or underscores; max 64 characters",
        )
    if canon in RESERVED_PROFILE_NAMES:
        raise error("profile_reserved", reason=canon)
    return canon


def profile_dir_for(root: Path | str | None, name: str, *, allow_default: bool = True) -> Path:
    canon = validate_name(name, allow_default=allow_default)
    return paths.profile_dir(root, canon)


def profile_exists(root: Path | str | None, name: str) -> bool:
    try:
        canon = validate_name(name)
    except PluginError:
        return False
    if canon == "default":
        return paths._root(root).is_dir()
    target = paths.profile_dir(root, canon)
    return target.exists()


def _is_deleted(root: Path | str | None, name: str) -> bool:
    return paths.tombstone_path(root, name).exists()


def _yaml_scalar(value: str) -> str:
    cleaned = value.strip()
    if len(cleaned) >= 2 and cleaned[0] == cleaned[-1] and cleaned[0] in {"'", '"'}:
        cleaned = cleaned[1:-1]
    if cleaned in {"~", "null", "Null", "NULL"}:
        return ""
    return cleaned[:200]


def parse_profile_meta_text(text: str) -> dict[str, str]:
    """Parse the small subset of ``profile.yaml`` used for listings.

    Reads top-level ``display_name``/``description`` and the Hermes Bots section
    membership under ``ui_meta -> hermes-bots -> sectionId/sectionName``. This
    intentionally mirrors the line-based stdlib reader in Hermes (no PyYAML).
    """
    meta = {"display_name": "", "description": "", "section_id": "", "section_name": ""}
    stack: list[tuple[int, str]] = []
    for raw_line in str(text or "").splitlines():
        stripped = raw_line.strip()
        if not stripped or stripped.startswith("#"):
            continue
        indent = len(raw_line) - len(raw_line.lstrip())
        match = _YAML_LINE.match(stripped)
        if not match:
            continue
        key = match.group("key")
        value = match.group("value").strip()
        while stack and indent <= stack[-1][0]:
            stack.pop()
        path = [item[1] for item in stack] + [key]
        if path == ["display_name"]:
            meta["display_name"] = _yaml_scalar(value)
        elif path == ["description"]:
            meta["description"] = _yaml_scalar(value)
        elif path == ["ui_meta", "hermes-bots", "sectionId"]:
            meta["section_id"] = _yaml_scalar(value)
        elif path == ["ui_meta", "hermes-bots", "sectionName"]:
            meta["section_name"] = _yaml_scalar(value)
        stack.append((indent, key))
    return meta


def _read_yaml_meta(profile_dir: Path) -> dict[str, str]:
    path = profile_dir / "profile.yaml"
    try:
        with open(path, encoding="utf-8-sig") as fh:
            text = fh.read(MAX_PROFILE_META_BYTES)
    except (OSError, UnicodeDecodeError):
        return parse_profile_meta_text("")
    return parse_profile_meta_text(text)


def _profile_entry(root: Path, name: str, *, is_default: bool) -> dict:
    directory = paths._root(root) if is_default else paths.profile_dir(root, name)
    meta = _read_yaml_meta(directory)
    stats = scan_categories(directory, is_default_root=is_default)
    total_files = sum(item["files"] for item in stats.values())
    total_bytes = sum(item["bytes"] for item in stats.values())
    return {
        "name": name,
        "isDefault": is_default,
        "path": str(directory),
        "displayName": meta["display_name"] or name,
        "description": meta["description"],
        "sectionId": meta["section_id"],
        "sectionName": meta["section_name"],
        "exists": directory.is_dir(),
        "hasIdentity": any(
            (directory / marker).is_file() or (directory / marker).is_symlink() for marker in IDENTITY_MARKERS
        ),
        "hasSecrets": stats.get("secrets", {}).get("files", 0) > 0,
        "totalFiles": total_files,
        "totalBytes": total_bytes,
        "categories": stats,
    }


def list_profiles(root: Path | str | None = None) -> list[dict]:
    """List the default profile and every live named profile with category stats."""
    root_path = paths._root(root)
    items: list[dict] = []
    if root_path.is_dir():
        items.append(_profile_entry(root_path, "default", is_default=True))
    profiles_root = paths.profiles_root(root_path)
    if profiles_root.is_dir():
        try:
            entries = sorted(profiles_root.iterdir(), key=lambda item: item.name)
        except OSError:
            entries = []
        for entry in entries:
            if not entry.is_dir() or entry.name == "default":
                continue
            if not PROFILE_ID_RE.match(entry.name):
                continue
            if _is_deleted(root_path, entry.name):
                continue
            if not has_identity_marker(entry):
                continue
            items.append(_profile_entry(root_path, entry.name, is_default=False))
    return items


def get_profile(root: Path | str | None, name: str) -> dict:
    canon = validate_name(name)
    if canon == "default":
        if not paths._root(root).is_dir():
            raise error("profile_not_found", profile=canon, status=404)
        return _profile_entry(paths._root(root), canon, is_default=True)
    directory = paths.profile_dir(root, canon)
    if not directory.is_dir() or _is_deleted(root, canon) or not has_identity_marker(directory):
        raise error("profile_not_found", profile=canon, status=404)
    return _profile_entry(root, canon, is_default=False)


def _sanitize_candidate(value: str) -> str:
    candidate = re.sub(r"[^a-z0-9_-]+", "-", value.strip().lower()).strip("-_")[:56]
    if not candidate or not PROFILE_ID_RE.match(candidate):
        return "imported"
    return candidate


def suggest_target_name(root: Path | str | None, source_name: str) -> str:
    """Suggest a free, valid profile name for an imported archive profile."""
    base = _sanitize_candidate(source_name)
    if base in RESERVED_PROFILE_NAMES:
        base = f"{base}-imported"
    if not profile_exists(root, base) and base not in RESERVED_PROFILE_NAMES:
        return base
    for index in range(2, 1000):
        suffix = "-imported" if index == 2 else f"-imported-{index - 1}"
        candidate = f"{base[: 64 - len(suffix)]}{suffix}"
        if not profile_exists(root, candidate) and candidate not in RESERVED_PROFILE_NAMES:
            return candidate
    return f"imported-{index}"


def profile_identity_markers() -> tuple[str, ...]:
    return IDENTITY_MARKERS
