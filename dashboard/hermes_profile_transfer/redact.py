"""Secret scrubbing for text files in credential-free exports."""

from __future__ import annotations

import re
from pathlib import Path

REDACT_SUFFIXES = frozenset(
    {
        ".md",
        ".txt",
        ".yaml",
        ".yml",
        ".json",
        ".jsonl",
        ".toml",
        ".ini",
        ".cfg",
        ".conf",
        ".py",
        ".sh",
        ".bash",
        ".zsh",
        ".js",
        ".ts",
        ".tsx",
        ".jsx",
        ".css",
        ".html",
        ".xml",
        ".csv",
    }
)
REDACT_NAMES = frozenset({".cursorrules"})

_FALLBACK_PATTERNS = (
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----.*?-----END [A-Z ]*PRIVATE KEY-----", re.DOTALL),
    re.compile(r"\b(?:sk|rk)-(?:proj-)?[A-Za-z0-9_-]{16,}\b"),
    re.compile(r"\bgh[pousr]_[A-Za-z0-9]{20,}\b"),
    re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b"),
    re.compile(r"\bAKIA[0-9A-Z]{16}\b"),
    re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b"),
    re.compile(r"\bAIza[0-9A-Za-z_-]{20,}\b"),
    re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b"),
    re.compile(r"(?i)\bBearer\s+[A-Za-z0-9._~+/=-]{16,}"),
)
_ASSIGNMENT = re.compile(
    r"(?im)^(?P<prefix>\s*(?:export\s+)?[A-Za-z0-9_.-]*"
    r"(?:api[_-]?key|token|secret|password|passwd|client[_-]?secret|authorization)"
    r"[A-Za-z0-9_.-]*\s*[:=]\s*)(?P<quote>['\"]?)(?P<value>[^\s'\"#,}]{6,})(?P=quote)"
)

REDACTED = "[REDACTED]"


def should_redact(path: Path) -> bool:
    name = path.name
    return (
        name in REDACT_NAMES
        or name.lower().endswith(".env.example")
        or name.lower().startswith("config.yaml.")
        or path.suffix.lower() in REDACT_SUFFIXES
    )


def _fallback_redact(text: str) -> str:
    for pattern in _FALLBACK_PATTERNS:
        text = pattern.sub(REDACTED, text)
    return _ASSIGNMENT.sub(
        lambda match: f"{match.group('prefix')}{match.group('quote')}{REDACTED}{match.group('quote')}",
        text,
    )


def is_secret_like(text: str) -> bool:
    return _fallback_redact(text) != text


def redact_text(text: str) -> str:
    """Force-redact secret-shaped strings, using Hermes' redactor when available."""
    try:
        from agent.redact import redact_sensitive_text
    except (ImportError, AttributeError, OSError):
        return _fallback_redact(text)
    try:
        redacted = redact_sensitive_text(text, force=True)
    except Exception:  # noqa: BLE001 - fall back to the local patterns
        return _fallback_redact(text)
    return redacted if isinstance(redacted, str) else _fallback_redact(text)


def redact_file(path: Path) -> bool:
    """Scrub *path* in place when it is a text file; return True when changed."""
    if not should_redact(path) or path.is_symlink() or not path.is_file():
        return False
    try:
        text = path.read_text(encoding="utf-8-sig")
    except (UnicodeDecodeError, OSError):
        return False
    redacted = redact_text(text)
    if redacted == text:
        return False
    path.write_text(redacted, encoding="utf-8")
    return True
