# HTTP API

Mounted at `/api/plugins/hermes-profile-transfer/`. Errors always have the shape
`{"code", "params", "detail"}`; the UI localizes by `code`.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Version, paths, formats, categories and limits |
| GET | `/profiles` | Live profiles with section membership, per-category file counts and byte sizes |
| POST | `/export` | Create an archive from selected profiles/categories |
| GET | `/exports` | List managed archives in the plugin exports folder |
| DELETE | `/exports/{name}` | Delete one managed archive |
| POST | `/import/inspect` | Inspect an archive by local path (`{"path"}`) |
| POST | `/import/inspect-upload` | Inspect an uploaded archive (multipart field `file`) |
| POST | `/import/apply` | Import selected profiles/categories from an inspected archive |
| GET | `/history` | Recent export/import operations (newest 100) |
| GET | `/diagnostics` | Storage paths and operation counts |

## `POST /export`

```json
{
  "profiles": ["work", "personal"],
  "categories": ["config", "memories", "skills"],
  "format": "tar.gz",
  "fileName": "my-backup",
  "destination": "",
  "confirmSecrets": false
}
```

- `categories` accepts a list or an object of booleans. Valid ids: `config`, `memories`, `skills`,
  `plugins`, `history`, `cron`, `workspace`, `customization`, `secrets`.
- `format` is `tar.gz` (default) or `zip`.
- `destination` is an optional absolute folder outside the Hermes root; empty uses the managed
  `exports/` folder.
- Selecting `secrets` requires `confirmSecrets: true`.

Response includes `archive`, `fileName`, `format`, `sizeBytes`, per-profile `profiles[]`,
`categories`, `hasSecrets`, `redacted`, `warnings[]` and `durationMs`.

## `POST /import/inspect` / `/import/inspect-upload`

Returns `{token, fileName, format, archiveSizeBytes, profiles[], totalFiles, totalBytes,
hasSecrets, categories}`. Each profile includes `sourceName`, `displayName`, `description`,
`sectionId`, `sectionName`, `validName`, `targetExists`, `suggestedName`, `files`, `bytes`,
`hasSecrets` and `categories` stats. Section membership comes from the archive manifest and falls
back to the profile's `profile.yaml` (`ui_meta.hermes-bots`).

Uploads are limited to 512 MiB; extracted content is limited to 2 GiB and 200 000 members.

## `POST /import/apply`

```json
{
  "token": "<from inspect>",
  "selections": [
    { "source": "work", "target": "work-copy", "categories": ["config", "memories"] }
  ],
  "confirmSecrets": false
}
```

Selections are validated before any write: target names must be valid lowercase profile ids, not
reserved (including `default`), and must not already exist. Target names must be unique within one
call. Returns `{ok, imported[], profiles[], warnings[]}`; `imported[]` contains `name`, `source`,
`path`, `files`, `bytes`, `categories`, `warnings` and `seededIdentity`.

## Structured error codes

`bad_request`, `profile_not_found`, `profile_exists`, `profile_invalid_name`, `profile_reserved`,
`export_no_profiles`, `export_no_categories`, `export_empty`, `secrets_confirmation_required`,
`format_unsupported`, `destination_invalid`, `export_failed`, `import_missing_file`,
`upload_missing`, `upload_too_large`, `archive_not_found`, `archive_invalid`, `archive_unsafe`,
`archive_too_large`, `archive_too_many_files`, `import_token_invalid`, `import_no_profiles`,
`import_profile_missing`, `import_empty`, `import_failed`, `import_no_categories`,
`export_not_found`, `storage_error`, `unknown`.
