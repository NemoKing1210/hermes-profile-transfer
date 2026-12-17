"""Filesystem locations for Hermes profiles, plugin data and exports."""

from __future__ import annotations

import os
import re
import sys
from pathlib import Path

from .constants import PLUGIN_ID

_ENV_REFERENCE = re.compile(r"%([^%]+)%|\$\{([^}]+)\}|\$([A-Za-z0-9_-]+)")


def _platform_default_root() -> Path:
    suffix = os.environ.get("HERMES_DATA_DIR_SUFFIX", "")
    if sys.platform == "win32":
        local = os.environ.get("LOCALAPPDATA", "").strip()
        base = Path(local) if local else Path.home() / "AppData" / "Local"
        return base / ("hermes" + suffix)
    return Path.home() / (".hermes" + suffix)


def _expand(raw: str) -> Path:
    def replace(match: re.Match) -> str:
        name = match.group(match.lastindex)
        return os.environ.get(name, match.group(0))

    text = _ENV_REFERENCE.sub(replace, raw)
    return Path(os.path.expanduser(os.path.expandvars(text)))


def hermes_root() -> Path:
    """The default Hermes root (the home of the ``default`` profile).

    Profiles live in ``<root>/profiles/<name>``. When Hermes is importable we ask
    it directly; otherwise we mirror its root rules: ``HERMES_HOME`` selects a
    custom root, or a profile directory inside a root resolves to that root.
    """
    try:
        from hermes_constants import get_default_hermes_root

        return Path(get_default_hermes_root())
    except (ImportError, AttributeError, OSError, RuntimeError):
        pass
    native = _platform_default_root()
    raw = os.environ.get("HERMES_HOME", "").strip()
    if not raw:
        return native
    env_path = _expand(raw)
    try:
        env_path.resolve().relative_to(native.resolve())
    except (OSError, ValueError):
        if env_path.parent.name == "profiles":
            return env_path.parent.parent
        return env_path
    return native


def _root(root: Path | str | None) -> Path:
    return Path(root) if root is not None else hermes_root()


def profiles_root(root: Path | str | None = None) -> Path:
    return _root(root) / "profiles"


def data_dir(root: Path | str | None = None) -> Path:
    path = _root(root) / "plugin-data" / PLUGIN_ID
    path.mkdir(parents=True, exist_ok=True)
    return path


def exports_dir(root: Path | str | None = None) -> Path:
    path = data_dir(root) / "exports"
    path.mkdir(parents=True, exist_ok=True)
    return path


def imports_dir(root: Path | str | None = None) -> Path:
    path = data_dir(root) / "imports"
    path.mkdir(parents=True, exist_ok=True)
    return path


def history_path(root: Path | str | None = None) -> Path:
    return data_dir(root) / "history.json"


def profile_dir(root: Path | str | None, name: str) -> Path:
    """Resolve a validated profile name to its directory.

    Callers validate the name first (or through :func:`profiles.profile_dir_for`);
    this helper refuses separators and traversal as a second line of defence.
    """
    if name == "default":
        return _root(root)
    if not name or "/" in name or "\\" in name or name in {".", ".."} or ".." in name:
        raise ValueError(f"Unsafe profile name: {name!r}")
    return profiles_root(root) / name


def tombstone_path(root: Path | str | None, name: str) -> Path:
    return profiles_root(root) / ".deleted" / name
