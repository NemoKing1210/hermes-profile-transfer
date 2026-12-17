"""Profile content classification: categories, runtime exclusions, credentials."""

from __future__ import annotations

import os
import re
from dataclasses import dataclass
from pathlib import Path

from .constants import (
    CATEGORIES,
    IDENTITY_MARKERS,
    RUNTIME_FILE_NAMES,
    RUNTIME_FILE_SUFFIXES,
    RUNTIME_ROOT_ENTRIES,
    SECRET_CATEGORY,
)

CONFIG_FILES = frozenset(
    {
        "config.yaml",
        "profile.yaml",
        "SOUL.md",
        "desktop.json",
        "mcp.json",
        "AGENTS.md",
        "CLAUDE.md",
        ".cursorrules",
        "todo.json",
        "system_prompt.md",
        "MEMORY.md",
        "USER.md",
        "models.json",
    }
)
MEMORY_ENTRIES = frozenset({"memories", "knowledge", "preferences"})
SKILL_ENTRIES = frozenset({"skills"})
PLUGIN_ENTRIES = frozenset({"plugins"})
HISTORY_ENTRIES = frozenset(
    {
        "state.db",
        "state.db-wal",
        "state.db-shm",
        "sessions",
        "projects.db",
        "projects.db-wal",
        "projects.db-shm",
    }
)
CRON_ENTRIES = frozenset({"cron"})
WORKSPACE_ENTRIES = frozenset({"workspace", "plans"})
CUSTOM_ENTRIES = frozenset(
    {
        "skins",
        "tui-widgets",
        "desktop",
        "hooks",
        "assets",
        "scripts",
        "state",
        "tui-theme-boot.json",
    }
)

# Hermes profile credential stores (mirrors hermes_cli.profiles.PROFILE_CREDENTIAL_PATHS
# without the backup/snapshot archives that are always treated as runtime state).
OS_CREDENTIAL_STORES = (
    ".ssh",
    ".aws",
    ".gnupg",
    ".kube",
    ".docker",
    ".azure",
    ".config/gh",
    ".config/gcloud",
    ".envrc",
)
CREDENTIAL_PATHS = frozenset(
    {
        "auth.json",
        ".env",
        "auth/google_oauth.json",
        ".op.env",
        "npmrc",
        ".anthropic_oauth.json",
        "google_token.json",
        "google_oauth_pending.json",
        "google_client_secret.json",
        "google_chat_user_tokens",
        "google_chat_user_client_secret.json",
        "google_chat_user_oauth_pending.json",
        "google_chat_user_token.json",
        "google_chat_user_oauth_pending",
        "slack_tokens.json",
        "honcho.json",
        "mem0.json",
        "webhook_subscriptions.json",
        "teams_pipeline_store.json",
        "mcp-tokens",
        "vault",
        "browser-profile",
        "browser_auth",
        "bot-desktop",
        "browser-profiles",
        "browser_profiles",
        "pairing",
        "platforms/pairing",
        "feishu_comment_pairing.json",
        "whatsapp/session",
        "platforms/whatsapp/session",
        "matrix/store",
        "platforms/matrix/store",
        "cache/bws_cache.json",
        "cache/bws_cache.enc.json",
        "workspace/meetings/node_token.json",
        "weixin/accounts",
        ".copilot_jwt.json",
        "runtime/photon-sidecar.json",
        "proxy",
        "chrome-debug",
        "home",
        *OS_CREDENTIAL_STORES,
    }
)
_CREDENTIAL_PARTS = tuple(tuple(p.casefold().split("/")) for p in CREDENTIAL_PATHS)
_STORE_COPY_RE = re.compile(
    r"auth\.json\..+|\.env\.bak.*"
    r"|config\.yaml\.(?:bak-\d{8}t\d{6}z(?:\.\d+)?|bak\.\d+|corrupt\..*|bak-pre-migrate-.*)"
)


@dataclass(frozen=True)
class FileEntry:
    rel_parts: tuple[str, ...]
    path: Path
    size: int
    category: str

    @property
    def rel_path(self) -> str:
        return "/".join(self.rel_parts)


def is_credential_path(parts: tuple[str, ...]) -> bool:
    """True for a credential store, anything below one, or a root writer copy."""
    folded = tuple(part.casefold() for part in parts)
    if not folded:
        return False
    if len(folded) == 1 and _STORE_COPY_RE.fullmatch(folded[0]):
        return True
    return any(folded[: len(store)] == store for store in _CREDENTIAL_PARTS)


def is_private_ancestor(parts: tuple[str, ...]) -> bool:
    """True when *parts* is a strict ancestor of a credential store."""
    folded = tuple(part.casefold() for part in parts)
    return any(len(store) > len(folded) and store[: len(folded)] == folded for store in _CREDENTIAL_PARTS)


def is_junk_name(name: str) -> bool:
    if not name:
        return True
    if name in {"__pycache__", ".DS_Store", "Thumbs.db"}:
        return True
    if name in RUNTIME_FILE_NAMES:
        return True
    return name.endswith(RUNTIME_FILE_SUFFIXES)


def is_runtime_top_entry(name: str) -> bool:
    return name in RUNTIME_ROOT_ENTRIES or is_junk_name(name)


def has_identity_marker(profile_dir: Path) -> bool:
    home = Path(profile_dir)
    for marker in IDENTITY_MARKERS:
        path = home / marker
        if path.is_file() or path.is_symlink():
            return True
    return False


def category_for_entry(name: str, *, is_default_root: bool) -> str | None:
    """Map a top-level profile entry to a category, or ``None`` when excluded."""
    if is_runtime_top_entry(name):
        return None
    if is_credential_path((name,)):
        return SECRET_CATEGORY
    if name in CONFIG_FILES:
        return "config"
    if name in MEMORY_ENTRIES:
        return "memories"
    if name in SKILL_ENTRIES:
        return "skills"
    if name in PLUGIN_ENTRIES:
        return "plugins"
    if name in HISTORY_ENTRIES:
        return "history"
    if name in CRON_ENTRIES:
        return "cron"
    if name in WORKSPACE_ENTRIES:
        return "workspace"
    if name in CUSTOM_ENTRIES:
        return "customization"
    if is_default_root:
        # The default profile home is the Hermes root and can contain arbitrary
        # unrelated files (a Docker working directory, a source checkout). Only
        # known Hermes surfaces are exported from it.
        return None
    return "customization"


def category_for_path(parts: tuple[str, ...], top_category: str | None) -> str | None:
    if top_category is None or not parts:
        return top_category
    if is_credential_path(parts):
        return SECRET_CATEGORY
    return top_category


def _iter_tree(
    directory: Path,
    rel_prefix: tuple[str, ...],
    category: str,
    *,
    is_default_root: bool,
):
    try:
        entries = list(os.scandir(directory))
    except OSError:
        return
    entries.sort(key=lambda item: item.name)
    for entry in entries:
        name = entry.name
        if is_junk_name(name):
            continue
        parts = (*rel_prefix, name)
        try:
            if entry.is_symlink():
                # Never follow or archive symlinks: they can escape the profile and
                # are rejected by safe archive extraction on import.
                continue
            is_dir = entry.is_dir(follow_symlinks=False)
            if not is_dir and not entry.is_file(follow_symlinks=False):
                continue
        except OSError:
            continue
        next_category = category_for_path(parts, category)
        if next_category is None:
            continue
        if is_dir:
            yield from _iter_tree(Path(entry.path), parts, next_category, is_default_root=is_default_root)
            continue
        try:
            size = entry.stat(follow_symlinks=False).st_size
        except OSError:
            continue
        yield FileEntry(parts, Path(entry.path), size, next_category)


def walk_profile(profile_dir: Path, *, is_default_root: bool = False):
    """Yield included files under *profile_dir* with their category.

    Runtime/junk entries, symlinks and (for the default Hermes root) unknown root
    entries are pruned before descending, so huge caches and the Hermes checkout
    are never traversed.
    """
    root = Path(profile_dir)
    if not root.is_dir():
        return
    try:
        entries = list(os.scandir(root))
    except OSError:
        return
    entries.sort(key=lambda item: item.name)
    for entry in entries:
        name = entry.name
        top_category = category_for_entry(name, is_default_root=is_default_root)
        if top_category is None:
            continue
        try:
            if entry.is_symlink():
                continue
            is_dir = entry.is_dir(follow_symlinks=False)
            if not is_dir and not entry.is_file(follow_symlinks=False):
                continue
        except OSError:
            continue
        if is_dir:
            yield from _iter_tree(Path(entry.path), (name,), top_category, is_default_root=is_default_root)
        else:
            try:
                size = entry.stat(follow_symlinks=False).st_size
            except OSError:
                continue
            yield FileEntry((name,), Path(entry.path), size, top_category)


def empty_stats() -> dict[str, dict[str, int]]:
    return {category: {"files": 0, "bytes": 0} for category in CATEGORIES}


def scan_categories(profile_dir: Path, *, is_default_root: bool = False) -> dict[str, dict[str, int]]:
    stats = empty_stats()
    for item in walk_profile(profile_dir, is_default_root=is_default_root):
        bucket = stats.setdefault(item.category, {"files": 0, "bytes": 0})
        bucket["files"] += 1
        bucket["bytes"] += item.size
    return stats
