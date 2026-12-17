"""Service facade for profile listing, export, import inspection and history."""

from __future__ import annotations

import re
import secrets
import time
from datetime import UTC, datetime
from pathlib import Path

from . import paths
from .archive import detect_format
from .constants import (
    CATEGORIES,
    DEFAULT_CATEGORIES,
    FORMATS,
    FULL_CATEGORIES,
    HISTORY_LIMIT,
    IMPORT_TOKEN_TTL_SECONDS,
    MAX_EXTRACTED_BYTES,
    MAX_MEMBERS,
    MAX_UPLOAD_BYTES,
    PLUGIN_ID,
    VERSION,
)
from .errors import error, short_reason
from .exporter import export_profiles as run_export
from .exporter import selected_categories
from .importer import apply_import as run_import
from .importer import inspect_archive, parse_selections
from .profiles import list_profiles
from .storage import file_lock, read_json, write_json_atomic

_TOKEN_RE = re.compile(r"^[A-Za-z0-9_-]{8,64}$")


def _iso_now() -> str:
    return datetime.now(UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


def _iso_from_ts(value: float) -> str:
    return datetime.fromtimestamp(value, UTC).strftime("%Y-%m-%dT%H:%M:%SZ")


class Service:
    """All profile-transfer operations for one Hermes root."""

    def __init__(self, root: Path | str | None = None) -> None:
        self.root = paths._root(root)

    # -- metadata ---------------------------------------------------------

    def health(self) -> dict:
        return {
            "ok": True,
            "version": VERSION,
            "pluginId": PLUGIN_ID,
            "hermesHome": str(self.root),
            "profilesRoot": str(paths.profiles_root(self.root)),
            "dataDir": str(paths.data_dir(self.root)),
            "exportsDir": str(paths.exports_dir(self.root)),
            "formats": list(FORMATS),
            "categories": list(CATEGORIES),
            "defaultCategories": list(DEFAULT_CATEGORIES),
            "fullCategories": list(FULL_CATEGORIES),
            "limits": {
                "maxUploadBytes": MAX_UPLOAD_BYTES,
                "maxExtractedBytes": MAX_EXTRACTED_BYTES,
                "maxMembers": MAX_MEMBERS,
            },
        }

    def diagnostics(self) -> dict:
        exports = self.list_exports()["items"]
        history = self.history()["items"]
        return {
            "root": str(self.root),
            "profilesRoot": str(paths.profiles_root(self.root)),
            "dataDir": str(paths.data_dir(self.root)),
            "exportsDir": str(paths.exports_dir(self.root)),
            "importsDir": str(paths.imports_dir(self.root)),
            "exportCount": len(exports),
            "historyCount": len(history),
        }

    def list_profiles(self) -> dict:
        return {
            "items": list_profiles(self.root),
            "categories": list(CATEGORIES),
            "defaultCategories": list(DEFAULT_CATEGORIES),
            "fullCategories": list(FULL_CATEGORIES),
            "formats": list(FORMATS),
        }

    # -- history ----------------------------------------------------------

    def history(self) -> dict:
        data = read_json(paths.history_path(self.root), [])
        items = data if isinstance(data, list) else []
        return {"items": [item for item in items if isinstance(item, dict)][:HISTORY_LIMIT]}

    def _record_history(self, entry: dict) -> None:
        path = paths.history_path(self.root)
        entry = {"id": secrets.token_hex(6), "at": _iso_now(), **entry}
        with file_lock(path):
            data = read_json(path, [])
            items = data if isinstance(data, list) else []
            items = [item for item in items if isinstance(item, dict)]
            items.insert(0, entry)
            write_json_atomic(path, items[:HISTORY_LIMIT])

    # -- exports ----------------------------------------------------------

    def export_profiles(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        raw_profiles = payload.get("profiles")
        if not isinstance(raw_profiles, list) or not raw_profiles:
            raise error("export_no_profiles", status=400)
        profile_names = [str(name) for name in raw_profiles if isinstance(name, str)]
        if not profile_names or len(profile_names) != len(raw_profiles):
            raise error("export_no_profiles", status=400)
        selected, full = selected_categories(payload.get("categories"))
        if not selected:
            raise error("export_no_categories", status=400)
        fmt = str(payload.get("format") or "tar.gz").strip().lower()
        if fmt not in FORMATS:
            raise error("format_unsupported", status=400, reason=fmt)
        file_name = payload.get("fileName")
        if file_name is not None and not isinstance(file_name, str):
            raise error("bad_request", status=400, field="fileName")
        destination = payload.get("destination")
        if destination is not None and not isinstance(destination, str):
            raise error("bad_request", status=400, field="destination")
        confirm_secrets = bool(payload.get("confirmSecrets", payload.get("confirm_secrets", False)))
        result = run_export(
            self.root,
            profile_names=profile_names,
            selected=selected,
            full_categories=full,
            fmt=fmt,
            file_name=file_name,
            destination=destination,
            confirm_secrets=confirm_secrets,
        )
        managed = Path(result["archive"]).parent.resolve() == paths.exports_dir(self.root).resolve()
        self._record_history(
            {
                "action": "export",
                "archive": result["archive"],
                "fileName": result["fileName"],
                "format": fmt,
                "sizeBytes": result["sizeBytes"],
                "profiles": [item["name"] for item in result["profiles"]],
                "categories": result["categories"],
                "hasSecrets": result["hasSecrets"],
                "managed": managed,
            }
        )
        return result

    def list_exports(self) -> dict:
        directory = paths.exports_dir(self.root)
        items = []
        try:
            entries = list(directory.iterdir())
        except OSError:
            entries = []
        for entry in entries:
            if not entry.is_file() or entry.name.startswith("."):
                continue
            lower = entry.name.lower()
            if not lower.endswith((".tar.gz", ".tgz", ".zip")):
                continue
            try:
                stat = entry.stat()
            except OSError:
                continue
            items.append(
                {
                    "name": entry.name,
                    "path": str(entry),
                    "sizeBytes": stat.st_size,
                    "modifiedAt": _iso_from_ts(stat.st_mtime),
                }
            )
        items.sort(key=lambda item: item["modifiedAt"], reverse=True)
        return {"items": items[:HISTORY_LIMIT]}

    def delete_export(self, name: str) -> dict:
        if not isinstance(name, str) or not name or Path(name).name != name or name in {".", ".."}:
            raise error("export_not_found", status=404)
        directory = paths.exports_dir(self.root).resolve()
        target = (directory / name).resolve(strict=False)
        try:
            target.relative_to(directory)
        except ValueError as exc:
            raise error("export_not_found", status=404) from exc
        if not target.is_file():
            raise error("export_not_found", status=404)
        try:
            target.unlink()
        except OSError as exc:
            raise error("storage_error", status=500, reason=short_reason(exc)) from exc
        return {"ok": True, "removed": name}

    # -- imports ----------------------------------------------------------

    def _cleanup_tokens(self) -> None:
        directory = paths.imports_dir(self.root)
        now = time.time()
        try:
            entries = list(directory.glob("*.json"))
        except OSError:
            return
        for meta_path in entries:
            meta = read_json(meta_path, None)
            if not isinstance(meta, dict):
                continue
            try:
                expires = float(meta.get("expiresAt", 0))
            except (TypeError, ValueError):
                expires = 0
            if expires > now:
                continue
            uploaded = meta.get("uploadedPath")
            if isinstance(uploaded, str):
                uploaded_path = Path(uploaded)
                try:
                    uploaded_path.resolve().relative_to(directory.resolve())
                except (OSError, ValueError):
                    pass
                else:
                    try:
                        uploaded_path.unlink(missing_ok=True)
                    except OSError:
                        pass
            try:
                meta_path.unlink(missing_ok=True)
            except OSError:
                pass

    def prepare_upload(self, filename: str | None) -> dict:
        self._cleanup_tokens()
        original = Path(filename or "").name or "archive"
        fmt = detect_format(original)
        token = secrets.token_urlsafe(16)
        extension = ".tar.gz" if fmt == "tar.gz" else ".zip"
        target = paths.imports_dir(self.root) / f"{token}{extension}"
        return {"token": token, "path": str(target), "fileName": original, "format": fmt}

    def finish_upload(self, token: str, filename: str | None) -> dict:
        if not isinstance(token, str) or not _TOKEN_RE.match(token):
            raise error("import_token_invalid", status=400)
        original = Path(filename or "").name or "archive"
        fmt = detect_format(original)
        extension = ".tar.gz" if fmt == "tar.gz" else ".zip"
        uploaded = paths.imports_dir(self.root) / f"{token}{extension}"
        if not uploaded.is_file():
            raise error("upload_missing", status=400)
        return self._inspect_and_store(
            token,
            uploaded,
            original_name=original,
            fmt=fmt,
            uploaded_path=uploaded,
        )

    def inspect_path(self, path: str) -> dict:
        self._cleanup_tokens()
        if not isinstance(path, str) or not path.strip():
            raise error("import_missing_file", status=400)
        archive = Path(path.strip()).expanduser()
        if not archive.is_file():
            raise error("archive_not_found", status=404)
        try:
            size = archive.stat().st_size
        except OSError as exc:
            raise error("archive_not_found", status=404, reason=short_reason(exc)) from exc
        if size > MAX_UPLOAD_BYTES:
            raise error("archive_too_large", status=413, limit=MAX_UPLOAD_BYTES)
        fmt = detect_format(archive.name)
        token = secrets.token_urlsafe(16)
        return self._inspect_and_store(
            token,
            archive,
            original_name=archive.name,
            fmt=fmt,
            uploaded_path=None,
        )

    def _inspect_and_store(
        self,
        token: str,
        archive: Path,
        *,
        original_name: str,
        fmt: str,
        uploaded_path: Path | None,
    ) -> dict:
        listing = inspect_archive(self.root, archive, fmt)
        meta = {
            "token": token,
            "archive": str(archive),
            "fileName": original_name,
            "format": fmt,
            "createdAt": time.time(),
            "expiresAt": time.time() + IMPORT_TOKEN_TTL_SECONDS,
            "uploadedPath": str(uploaded_path) if uploaded_path is not None else None,
        }
        meta_path = paths.imports_dir(self.root) / f"{token}.json"
        try:
            write_json_atomic(meta_path, meta)
        except OSError as exc:
            raise error("storage_error", status=500, reason=short_reason(exc)) from exc
        stat = archive.stat()
        return {
            "ok": True,
            "token": token,
            "fileName": original_name,
            "format": fmt,
            "archiveSizeBytes": stat.st_size,
            "profiles": listing["profiles"],
            "totalFiles": listing["totalFiles"],
            "totalBytes": listing["totalBytes"],
            "hasSecrets": listing["hasSecrets"],
            "categories": list(CATEGORIES),
        }

    def resolve_token(self, token: str) -> dict:
        if not isinstance(token, str) or not _TOKEN_RE.match(token):
            raise error("import_token_invalid", status=400)
        meta_path = paths.imports_dir(self.root) / f"{token}.json"
        meta = read_json(meta_path, None)
        if not isinstance(meta, dict):
            raise error("import_token_invalid", status=400)
        try:
            expires = float(meta.get("expiresAt", 0))
        except (TypeError, ValueError):
            expires = 0
        if expires < time.time():
            self._cleanup_tokens()
            raise error("import_token_invalid", status=400)
        archive = meta.get("archive")
        if not isinstance(archive, str) or not Path(archive).is_file():
            raise error("archive_not_found", status=404)
        return meta

    def _drop_token(self, token: str, meta: dict) -> None:
        uploaded = meta.get("uploadedPath")
        if isinstance(uploaded, str):
            uploaded_path = Path(uploaded)
            try:
                uploaded_path.resolve().relative_to(paths.imports_dir(self.root).resolve())
            except (OSError, ValueError):
                pass
            else:
                try:
                    uploaded_path.unlink(missing_ok=True)
                except OSError:
                    pass
        try:
            (paths.imports_dir(self.root) / f"{token}.json").unlink(missing_ok=True)
        except OSError:
            pass

    def apply_import(self, payload: dict) -> dict:
        if not isinstance(payload, dict):
            raise error("bad_request", status=400)
        token = payload.get("token")
        if not isinstance(token, str):
            raise error("import_token_invalid", status=400)
        meta = self.resolve_token(token)
        selections = parse_selections(payload.get("selections"))
        confirm_secrets = bool(payload.get("confirmSecrets", payload.get("confirm_secrets", False)))
        raw_default = payload.get("categories")
        default_categories = None
        if raw_default is not None:
            default_categories, _ = selected_categories(raw_default)
        archive = Path(meta["archive"])
        fmt = meta.get("format") or detect_format(meta.get("fileName") or archive.name)
        try:
            archive_size = archive.stat().st_size
        except OSError:
            archive_size = 0
        result = run_import(
            self.root,
            archive,
            fmt,
            selections,
            confirm_secrets=confirm_secrets,
            default_categories=default_categories,
        )
        self._drop_token(token, meta)
        has_secrets = any("secrets" in (item.get("categories") or []) for item in result["imported"])
        self._record_history(
            {
                "action": "import",
                "fileName": meta.get("fileName") or archive.name,
                "format": fmt,
                "archiveSizeBytes": archive_size,
                "profiles": [item["name"] for item in result["imported"]],
                "categories": sorted(
                    {category for item in result["imported"] for category in item.get("categories", [])}
                ),
                "hasSecrets": has_secrets,
            }
        )
        return result


_SERVICE: Service | None = None


def get_service() -> Service:
    global _SERVICE
    if _SERVICE is None:
        _SERVICE = Service()
    return _SERVICE


def reset_service() -> None:
    global _SERVICE
    _SERVICE = None
