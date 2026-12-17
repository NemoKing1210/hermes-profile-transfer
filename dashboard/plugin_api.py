"""HTTP API for the hermes-profile-transfer plugin, mounted at /api/plugins/hermes-profile-transfer."""

from __future__ import annotations

import asyncio
import hashlib
import logging
import sys
from pathlib import Path

_DASHBOARD_DIR = Path(__file__).resolve().parent
if str(_DASHBOARD_DIR) not in sys.path:
    sys.path.insert(0, str(_DASHBOARD_DIR))

_PACKAGE_NAME = "hermes_profile_transfer"
_PACKAGE_DIR = _DASHBOARD_DIR / _PACKAGE_NAME


def _package_source_stamp(package_dir: Path) -> str:
    digest = hashlib.sha256()
    root = Path(package_dir)
    for path in sorted(root.rglob("*.py"), key=lambda item: item.relative_to(root).as_posix()):
        digest.update(path.relative_to(root).as_posix().encode("utf-8"))
        digest.update(b"\0")
        digest.update(path.read_bytes())
    return digest.hexdigest()


def _drop_stale_package(package_dir: Path | None = None) -> None:
    """Forget cached package modules after Hermes remounts updated plugin files."""
    package = sys.modules.get(_PACKAGE_NAME)
    root = _PACKAGE_DIR if package_dir is None else Path(package_dir)
    if package is None or getattr(package, "SOURCE_STAMP", None) == _package_source_stamp(root):
        return
    for name in [
        name for name in list(sys.modules) if name == _PACKAGE_NAME or name.startswith(_PACKAGE_NAME + ".")
    ]:
        sys.modules.pop(name, None)


_drop_stale_package()

from fastapi import APIRouter, Body, File, UploadFile
from fastapi.responses import JSONResponse

from hermes_profile_transfer.errors import PluginError, error, short_reason
from hermes_profile_transfer.service import get_service

router = APIRouter()
logger = logging.getLogger(__name__)

_UPLOAD_CHUNK = 1024 * 1024


def _failure(exc: Exception) -> JSONResponse:
    if isinstance(exc, PluginError):
        return JSONResponse(status_code=exc.status, content=exc.to_payload())
    if isinstance(exc, OSError):
        logger.exception("Plugin API route failed to access files")
        failure = error("storage_error", status=500, reason=short_reason(exc))
        return JSONResponse(status_code=failure.status, content=failure.to_payload())
    logger.exception("Unhandled error in plugin API route")
    failure = error("unknown", status=500)
    return JSONResponse(status_code=failure.status, content=failure.to_payload())


async def _run(fn):
    try:
        return await asyncio.to_thread(fn)
    except Exception as exc:  # noqa: BLE001 - every route maps failures to a structured payload
        return _failure(exc)


def _require_dict(body) -> dict:
    if not isinstance(body, dict):
        raise error("bad_request", status=400)
    return body


@router.get("/health")
async def health():
    return await _run(lambda: get_service().health())


@router.get("/profiles")
async def profiles():
    return await _run(lambda: get_service().list_profiles())


@router.post("/export")
async def export_profiles(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().export_profiles(_require_dict(body)))


@router.get("/exports")
async def list_exports():
    return await _run(lambda: get_service().list_exports())


@router.delete("/exports/{name}")
async def delete_export(name: str):
    return await _run(lambda: get_service().delete_export(name))


@router.post("/import/inspect")
async def inspect_import_path(body: dict = Body(default_factory=dict)):
    def apply():
        path = _require_dict(body).get("path")
        if not isinstance(path, str):
            raise error("bad_request", status=400, field="path")
        return get_service().inspect_path(path)

    return await _run(apply)


@router.post("/import/inspect-upload")
async def inspect_import_upload(file: UploadFile = File(...)):
    from hermes_profile_transfer.constants import MAX_UPLOAD_BYTES

    prepared = None
    try:
        prepared = await asyncio.to_thread(lambda: get_service().prepare_upload(file.filename))
        target = Path(prepared["path"])
        total = 0
        out = await asyncio.to_thread(open, target, "wb")
        try:
            while True:
                chunk = await file.read(_UPLOAD_CHUNK)
                if not chunk:
                    break
                total += len(chunk)
                if total > MAX_UPLOAD_BYTES:
                    raise error("upload_too_large", status=413, limit=MAX_UPLOAD_BYTES)
                await asyncio.to_thread(out.write, chunk)
        finally:
            await asyncio.to_thread(out.close)
        if total == 0:
            raise error("upload_missing", status=400)
        result = await asyncio.to_thread(
            lambda: get_service().finish_upload(prepared["token"], prepared["fileName"])
        )
        return result
    except Exception as exc:  # noqa: BLE001 - uploads map every failure to a payload
        if prepared is not None:
            try:
                Path(prepared["path"]).unlink(missing_ok=True)
            except OSError:
                pass
        return _failure(exc)
    finally:
        await file.close()


@router.post("/import/apply")
async def apply_import(body: dict = Body(default_factory=dict)):
    return await _run(lambda: get_service().apply_import(_require_dict(body)))


@router.get("/history")
async def history():
    return await _run(lambda: get_service().history())


@router.get("/diagnostics")
async def diagnostics():
    return await _run(lambda: get_service().diagnostics())
