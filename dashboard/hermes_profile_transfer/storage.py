"""Atomic JSON persistence and cross-process locks."""

from __future__ import annotations

import contextlib
import json
import os
import tempfile
import threading
import time
from contextlib import contextmanager
from pathlib import Path

_LOCKS: dict[str, threading.RLock] = {}
_LOCKS_GUARD = threading.Lock()
_DEPTHS = threading.local()


def _lock_for(path: Path) -> threading.RLock:
    key = str(path.absolute())
    with _LOCKS_GUARD:
        lock = _LOCKS.get(key)
        if lock is None:
            lock = _LOCKS[key] = threading.RLock()
        return lock


def _lock_handle(handle, *, timeout: float = 30.0) -> None:
    if os.name == "nt":
        import msvcrt

        deadline = time.monotonic() + timeout
        while True:
            handle.seek(0)
            try:
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
                return
            except OSError:
                if time.monotonic() >= deadline:
                    raise
                time.sleep(0.05)
    else:
        import fcntl

        fcntl.flock(handle.fileno(), fcntl.LOCK_EX)


def _unlock_handle(handle) -> None:
    if os.name == "nt":
        import msvcrt

        handle.seek(0)
        msvcrt.locking(handle.fileno(), msvcrt.LK_UNLCK, 1)
    else:
        import fcntl

        fcntl.flock(handle.fileno(), fcntl.LOCK_UN)


@contextmanager
def file_lock(path: Path):
    """Reentrant thread + cross-process lock keyed by ``path``."""
    path = Path(path)
    lock_path = path.with_name(path.name + ".lock")
    key = str(lock_path.absolute())
    with _lock_for(lock_path), contextlib.ExitStack() as stack:
        depths = getattr(_DEPTHS, "values", None)
        if depths is None:
            depths = _DEPTHS.values = {}
        depth = depths.get(key, 0)
        if depth > 0:
            depths[key] = depth + 1
            try:
                yield
            finally:
                depths[key] -= 1
            return
        if not lock_path.parent.is_dir():
            depths[key] = 1
            try:
                yield
            finally:
                depths.pop(key, None)
            return
        handle = None
        try:
            handle = stack.enter_context(open(lock_path, "a+b"))
            _lock_handle(handle)
        except OSError:
            handle = None
        depths[key] = 1
        try:
            yield
        finally:
            depths.pop(key, None)
            if handle is not None:
                with contextlib.suppress(OSError):
                    _unlock_handle(handle)


def write_json_atomic(path: Path, value, *, mode: int | None = None) -> None:
    """Write ``value`` so readers see either the old file or the new one."""
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with _lock_for(path), file_lock(path):
        fd, tmp_name = tempfile.mkstemp(prefix=f".{path.name}.", suffix=".tmp", dir=str(path.parent))
        try:
            with os.fdopen(fd, "w", encoding="utf-8", newline="\n") as fh:
                json.dump(value, fh, ensure_ascii=False, indent=1)
                fh.flush()
                os.fsync(fh.fileno())
            if mode is not None:
                with contextlib.suppress(OSError):
                    os.chmod(tmp_name, mode)
            os.replace(tmp_name, path)
        except Exception:
            with contextlib.suppress(OSError):
                os.unlink(tmp_name)
            raise


def read_json(path: Path, default):
    """Read a JSON document, tolerating missing or corrupt files."""
    try:
        with open(path, encoding="utf-8") as fh:
            return json.load(fh)
    except (FileNotFoundError, OSError, ValueError):
        return default
