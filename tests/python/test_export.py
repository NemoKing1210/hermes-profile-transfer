from __future__ import annotations

import tarfile
import zipfile
from pathlib import Path

import pytest

from hermes_profile_transfer.archive import read_manifest
from hermes_profile_transfer.errors import PluginError
from hermes_profile_transfer.service import Service


def _names(archive: Path, fmt: str) -> set[str]:
    if fmt == "tar.gz":
        with tarfile.open(archive, "r:gz") as tf:
            return {member.name for member in tf.getmembers()}
    with zipfile.ZipFile(archive) as zf:
        return set(zf.namelist())


def _read(archive: Path, fmt: str, name: str) -> bytes:
    if fmt == "tar.gz":
        with tarfile.open(archive, "r:gz") as tf:
            extracted = tf.extractfile(name)
            assert extracted is not None
            return extracted.read()
    with zipfile.ZipFile(archive) as zf:
        return zf.read(name)


def test_export_single_profile_tar_gz_redacts_and_excludes_secrets(hermes_root):
    service = Service(hermes_root)
    result = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config", "memories", "skills"],
            "format": "tar.gz",
            "fileName": "work-backup",
        }
    )
    archive = Path(result["archive"])
    assert archive.name == "work-backup.tar.gz"
    assert archive.is_file()
    assert result["ok"] is True
    assert result["hasSecrets"] is False
    names = _names(archive, "tar.gz")
    assert "work/config.yaml" in names
    assert "work/SOUL.md" in names
    assert "work/memories/MEMORY.md" in names
    assert "work/skills/beta/SKILL.md" in names
    assert "work/.env" not in names
    assert "work/auth.json" not in names
    assert "work/sessions/s1.json" not in names
    assert "work/cron/jobs.json" not in names
    manifest = read_manifest(archive, "tar.gz")
    assert manifest["generator"] == "hermes-profile-transfer"
    assert manifest["profiles"][0]["name"] == "work"
    assert manifest["profiles"][0]["sectionId"] == "clients"
    assert manifest["profiles"][0]["sectionName"] == "Clients & Partners"
    assert manifest["hasSecrets"] is False
    assert manifest["redacted"] is True
    # archive is readable by Hermes native importer: exactly one top-level dir
    assert {name.split("/", 1)[0] for name in names if name != "hermes-profile-transfer.json"} == {"work"}
    # history recorded
    history = service.history()["items"]
    assert history[0]["action"] == "export"
    assert history[0]["profiles"] == ["work"]
    assert history[0]["managed"] is True


def test_export_redacts_secret_values_from_config(hermes_root):
    service = Service(hermes_root)
    result = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config"],
            "format": "zip",
            "fileName": "work-config",
        }
    )
    archive = Path(result["archive"])
    assert archive.name == "work-config.zip"
    config = _read(archive, "zip", "work/config.yaml").decode("utf-8")
    assert "model:" in config
    assert result["redacted"] is True
    assert result["profiles"][0]["redactedFiles"] >= 0


def test_export_secrets_are_opt_in_and_require_confirmation(hermes_root):
    service = Service(hermes_root)
    with pytest.raises(PluginError) as exc:
        service.export_profiles(
            {
                "profiles": ["work"],
                "categories": ["config", "secrets"],
                "format": "zip",
                "fileName": "with-secrets",
            }
        )
    assert exc.value.code == "secrets_confirmation_required"

    result = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config", "secrets"],
            "format": "zip",
            "fileName": "with-secrets",
            "confirmSecrets": True,
        }
    )
    archive = Path(result["archive"])
    names = _names(archive, "zip")
    assert "work/.env" in names
    assert "work/auth.json" in names
    assert "work/home/.ssh/id_rsa" in names
    assert _read(archive, "zip", "work/.env").decode("utf-8") == "WORK_SECRET=super-secret-value\n"
    assert result["hasSecrets"] is True
    assert result["redacted"] is False


def test_export_multiple_profiles_and_unknown_root_entries_excluded(hermes_root):
    service = Service(hermes_root)
    result = service.export_profiles(
        {
            "profiles": ["default", "work", "personal"],
            "categories": ["config", "workspace", "customization"],
            "format": "tar.gz",
        }
    )
    archive = Path(result["archive"])
    names = _names(archive, "tar.gz")
    assert any(name.startswith("default/") for name in names)
    assert any(name.startswith("work/") for name in names)
    assert any(name.startswith("personal/") for name in names)
    assert "default/hermes-agent/README.md" not in names
    assert "default/profiles/work/config.yaml" not in names
    assert "work/cache/tmp.bin" not in names
    assert "work/workspace/note.txt" in names
    assert "work/skins/dark/theme.yaml" in names
    assert "work/local_note.md" in names
    assert "work/workspace/meetings/node_token.json" not in names
    assert len(result["profiles"]) == 3


def test_export_validation_errors(hermes_root, tmp_path):
    service = Service(hermes_root)
    with pytest.raises(PluginError) as exc:
        service.export_profiles({"profiles": [], "categories": ["config"]})
    assert exc.value.code == "export_no_profiles"
    with pytest.raises(PluginError) as exc:
        service.export_profiles({"profiles": ["work"], "categories": []})
    assert exc.value.code == "export_no_categories"
    with pytest.raises(PluginError) as exc:
        service.export_profiles({"profiles": ["work"], "categories": ["config"], "format": "rar"})
    assert exc.value.code == "format_unsupported"
    with pytest.raises(PluginError) as exc:
        service.export_profiles({"profiles": ["missing"], "categories": ["config"]})
    assert exc.value.code == "profile_not_found"
    with pytest.raises(PluginError) as exc:
        service.export_profiles(
            {
                "profiles": ["work"],
                "categories": ["config"],
                "destination": str(hermes_root / "profiles" / "work"),
            }
        )
    assert exc.value.code == "destination_invalid"
    with pytest.raises(PluginError) as exc:
        service.export_profiles(
            {
                "profiles": ["work"],
                "categories": ["config"],
                "destination": "relative/path",
            }
        )
    assert exc.value.code == "destination_invalid"


def test_export_custom_destination_and_unique_name(hermes_root, tmp_path):
    service = Service(hermes_root)
    destination = tmp_path / "my-exports"
    first = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config"],
            "format": "zip",
            "fileName": "same",
            "destination": str(destination),
        }
    )
    second = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config"],
            "format": "zip",
            "fileName": "same",
            "destination": str(destination),
        }
    )
    assert Path(first["archive"]).name == "same.zip"
    assert Path(second["archive"]).name == "same-2.zip"
    assert service.history()["items"][0]["managed"] is False


def test_list_and_delete_exports(hermes_root):
    service = Service(hermes_root)
    service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config"],
            "format": "zip",
            "fileName": "list-me",
        }
    )
    items = service.list_exports()["items"]
    assert [item["name"] for item in items] == ["list-me.zip"]
    assert items[0]["sizeBytes"] > 0
    removed = service.delete_export("list-me.zip")
    assert removed == {"ok": True, "removed": "list-me.zip"}
    assert service.list_exports()["items"] == []
    with pytest.raises(PluginError) as exc:
        service.delete_export("list-me.zip")
    assert exc.value.code == "export_not_found"
