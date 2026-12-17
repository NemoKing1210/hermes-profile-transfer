# Security Policy

## Reporting a vulnerability

Please report security issues privately through GitHub security advisories on
[NemoKing1210/hermes-profile-transfer](https://github.com/NemoKing1210/hermes-profile-transfer/security).
Do not open a public issue for a vulnerability.

## Handling profile data

- Credential stores (`.env`, `auth.json`, OAuth tokens, vaults, MCP tokens, SSH/GH stores and other
  known paths) are excluded from exports and imports unless the user explicitly selects the
  **Credentials & secrets** category and confirms the warning.
- Credential-free exports scrub secret-shaped values from text files before writing the archive.
- Archives are written with owner-only permissions (where supported) and contain a metadata-only
  manifest — no file contents.
- Upload headers and bodies are never logged. Import tokens are random, expire after 24 hours and
  are consumed after a successful import.
- Archive extraction rejects absolute paths, `..`, Windows drive paths, symlinks, hardlinks and
  special files, and enforces upload, uncompressed-size and member-count limits.
- Existing profiles are never overwritten by an import.

No telemetry or external network requests are made by the plugin.
