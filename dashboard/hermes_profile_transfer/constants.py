"""Constants shared across the profile-transfer backend."""

from __future__ import annotations

import re

PLUGIN_ID = "hermes-profile-transfer"
VERSION = "1.0.4"

PROFILE_ID_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,63}$")
RESERVED_PROFILE_NAMES = frozenset({"hermes", "default", "test", "tmp", "root", "sudo"})
IDENTITY_MARKERS = ("config.yaml", ".env", "SOUL.md", "profile.yaml", "auth.json", "state.db")

FORMATS = ("tar.gz", "zip")
FORMAT_EXTENSIONS = {"tar.gz": ".tar.gz", "zip": ".zip"}

CATEGORIES = (
    "config",
    "memories",
    "skills",
    "plugins",
    "history",
    "cron",
    "workspace",
    "customization",
    "secrets",
)
DEFAULT_CATEGORIES = ("config", "memories", "skills", "plugins")
FULL_CATEGORIES = (
    "config",
    "memories",
    "skills",
    "plugins",
    "history",
    "cron",
    "workspace",
    "customization",
)
SECRET_CATEGORY = "secrets"

MANIFEST_NAME = "hermes-profile-transfer.json"
MANIFEST_FORMAT_VERSION = 1

# Upload / extraction safety limits.
MAX_UPLOAD_BYTES = 512 * 1024 * 1024
MAX_EXTRACTED_BYTES = 2 * 1024 * 1024 * 1024
MAX_MEMBERS = 200_000
MAX_MANIFEST_BYTES = 1024 * 1024
MAX_PROFILE_META_BYTES = 64 * 1024
IMPORT_TOKEN_TTL_SECONDS = 24 * 60 * 60
HISTORY_LIMIT = 100

# Files/entries that are regenerable runtime state or junk, never exported/imported.
RUNTIME_ROOT_ENTRIES = frozenset(
    {
        "__pycache__",
        "cache",
        "logs",
        "runtime",
        "sandboxes",
        "telemetry",
        "source-checks",
        "plugin-update-checks",
        "image_cache",
        "audio_cache",
        "document_cache",
        "browser_screenshots",
        "backups",
        "state-snapshots",
        "checkpoints",
        ".curator_backups",
        "orca-sessions",
        "node_modules",
        "installs",
        "tools",
        "models",
        "runtimes",
        "node",
        "hermes-agent",
        ".worktrees",
        "profiles",
        "desktop-plugins",
        "plugin-data",
        "lsp",
        "pending",
        "pending_messages",
        "credentials",
        "bin",
    }
)

RUNTIME_FILE_NAMES = frozenset(
    {
        ".mcp-discovery.lock",
        "active_profile",
        "gateway.pid",
        "gateway_state.json",
        "processes.json",
        "models_dev_cache.etag",
        "models_dev_cache.json",
        "provider_models_cache.json",
        "quota_cache.json",
        ".skills_prompt_snapshot.json",
        "install_id",
        "gateway-starts.log",
        ".hermes-update-in-progress.lock",
        ".clean_shutdown",
        "channel_directory.json",
        "errors.log",
    }
)

RUNTIME_FILE_SUFFIXES = (".lock", ".tmp", ".sock", ".pyc", ".pyo")
