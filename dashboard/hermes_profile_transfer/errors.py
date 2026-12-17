"""Structured, language-neutral errors.

The wire payload is ``{"code", "params", "detail"}``: the UI localizes by
``code``; ``detail`` is an English fallback for logs and older clients.
"""

from __future__ import annotations

DETAILS: dict[str, str] = {
    "bad_request": "Invalid request",
    "not_found": "Not found",
    "storage_error": "Could not read or write plugin data",
    "profile_not_found": "Profile not found",
    "profile_exists": "A profile with this name already exists",
    "profile_invalid_name": "Invalid profile name",
    "profile_reserved": "That profile name is reserved",
    "export_no_profiles": "Select at least one profile to export",
    "export_no_categories": "Select at least one content category",
    "export_empty": "No files matched the selected profiles and categories",
    "secrets_confirmation_required": "Confirm that the archive may contain credentials and secrets",
    "format_unsupported": "Unsupported archive format",
    "destination_invalid": "Choose a valid destination folder outside profiles",
    "export_failed": "Could not create the profile archive",
    "import_missing_file": "Choose an archive file to import",
    "upload_missing": "No archive was uploaded",
    "upload_too_large": "The uploaded archive is too large",
    "archive_not_found": "The archive could not be found",
    "archive_invalid": "The file is not a valid profile archive",
    "archive_unsafe": "The archive contains an unsafe path or link",
    "archive_too_large": "The archive is too large to import",
    "archive_too_many_files": "The archive contains too many files",
    "import_token_invalid": "The inspected archive expired or is unknown. Inspect it again.",
    "import_no_profiles": "Select at least one profile to import",
    "import_profile_missing": "The selected profile is not in the archive",
    "import_empty": "The selection contains no files to import",
    "import_failed": "Could not import the profile archive",
    "import_no_categories": "Select at least one category to import",
    "export_not_found": "The export file was not found",
    "unknown": "Unknown error",
}


class PluginError(Exception):
    """An error that is safe and useful to show to a person."""

    def __init__(self, code: str, params: dict | None = None, status: int = 400) -> None:
        self.code = code
        self.params = dict(params or {})
        self.status = status
        super().__init__(self.detail)

    @property
    def detail(self) -> str:
        return DETAILS.get(self.code, DETAILS["unknown"])

    def to_payload(self) -> dict:
        return {"code": self.code, "params": self.params, "detail": self.detail}


def error(code: str, status: int = 400, **params) -> PluginError:
    return PluginError(code, params, status)


def short_reason(value, *, limit: int = 200) -> str | None:
    """Single-line, bounded detail suitable for an error ``reason`` param."""
    if value is None:
        return None
    text = " ".join(str(value).replace("\r", " ").replace("\n", " ").split())
    if not text:
        return None
    return text[:limit]
