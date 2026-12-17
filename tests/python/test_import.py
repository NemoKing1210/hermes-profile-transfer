from __future__ import annotations

import io
import tarfile
import zipfile
from pathlib import Path

import pytest

from hermes_profile_transfer.errors import PluginError
from hermes_profile_transfer.service import Service


def _upload(service: Service, path: Path, filename: str | None = None) -> dict:
    prepared = service.prepare_upload(filename or path.name)
    Path(prepared["path"]).write_bytes(path.read_bytes())
    return service.finish_upload(prepared["token"], prepared["fileName"])


def test_inspect_and_apply_roundtrip(hermes_root):
    service = Service(hermes_root)
    exported = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config", "memories", "skills"],
            "format": "tar.gz",
            "fileName": "roundtrip",
        }
    )
    archive = Path(exported["archive"])
    inspected = _upload(service, archive)
    assert inspected["ok"] is True
    assert inspected["format"] == "tar.gz"
    assert inspected["hasSecrets"] is False
    assert [item["sourceName"] for item in inspected["profiles"]] == ["work"]
    profile = inspected["profiles"][0]
    assert profile["suggestedName"] == "work-imported"
    assert profile["targetExists"] is True
    assert profile["sectionId"] == "clients"
    assert profile["sectionName"] == "Clients & Partners"
    assert profile["categories"]["config"]["files"] == 3
    assert profile["categories"]["skills"]["files"] == 1

    applied = service.apply_import(
        {
            "token": inspected["token"],
            "selections": [
                {
                    "source": "work",
                    "target": "work-copy",
                    "categories": ["config", "memories"],
                }
            ],
        }
    )
    assert applied["ok"] is True
    assert applied["profiles"] == ["work-copy"]
    target = hermes_root / "profiles" / "work-copy"
    assert (target / "config.yaml").is_file()
    assert (target / "memories" / "MEMORY.md").is_file()
    assert not (target / "skills" / "beta" / "SKILL.md").exists()
    # source is untouched
    assert (hermes_root / "profiles" / "work" / "skills" / "beta" / "SKILL.md").is_file()
    history = service.history()["items"]
    assert history[0]["action"] == "import"
    assert history[0]["profiles"] == ["work-copy"]

    # token is consumed
    with pytest.raises(PluginError) as exc:
        service.apply_import(
            {
                "token": inspected["token"],
                "selections": [{"source": "work", "target": "another"}],
            }
        )
    assert exc.value.code == "import_token_invalid"


def test_import_zip_and_secret_handling(hermes_root):
    service = Service(hermes_root)
    exported = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config", "secrets"],
            "format": "zip",
            "fileName": "secret-zip",
            "confirmSecrets": True,
        }
    )
    inspected = _upload(service, Path(exported["archive"]))
    assert inspected["hasSecrets"] is True
    profile = inspected["profiles"][0]
    assert profile["categories"]["secrets"]["files"] >= 3

    # Importing without secrets skips credential files.
    applied = service.apply_import(
        {
            "token": inspected["token"],
            "selections": [{"source": "work", "target": "safe-copy", "categories": ["config"]}],
        }
    )
    target = hermes_root / "profiles" / "safe-copy"
    assert not (target / ".env").exists()
    assert (target / "config.yaml").is_file()
    assert applied["profiles"] == ["safe-copy"]

    # Importing secrets requires confirmation.
    inspected2 = _upload(service, Path(exported["archive"]))
    with pytest.raises(PluginError) as exc:
        service.apply_import(
            {
                "token": inspected2["token"],
                "selections": [{"source": "work", "target": "secret-copy", "categories": ["secrets"]}],
            }
        )
    assert exc.value.code == "secrets_confirmation_required"
    applied2 = service.apply_import(
        {
            "token": inspected2["token"],
            "selections": [{"source": "work", "target": "secret-copy", "categories": ["secrets"]}],
            "confirmSecrets": True,
        }
    )
    assert applied2["ok"] is True
    assert (hermes_root / "profiles" / "secret-copy" / ".env").read_text(encoding="utf-8") == (
        "WORK_SECRET=super-secret-value\n"
    )


def test_import_native_hermes_single_profile_archive(hermes_root, tmp_path):
    service = Service(hermes_root)
    archive = tmp_path / "native.tar.gz"
    with tarfile.open(archive, "w:gz") as tf:
        for rel, content in {
            "native/config.yaml": "model: {}\n",
            "native/memories/MEMORY.md": "native memory\n",
            "native/.env": "SECRET=1\n",
            "native/cache/x.bin": "skip",
        }.items():
            data = content.encode("utf-8")
            info = tarfile.TarInfo(rel)
            info.size = len(data)
            tf.addfile(info, io.BytesIO(data))
    inspected = service.inspect_path(str(archive))
    assert [item["sourceName"] for item in inspected["profiles"]] == ["native"]
    assert inspected["hasSecrets"] is True
    assert inspected["profiles"][0]["categories"]["config"]["files"] == 1
    assert inspected["profiles"][0]["categories"]["memories"]["files"] == 1
    assert inspected["profiles"][0]["categories"]["secrets"]["files"] == 1
    applied = service.apply_import(
        {
            "token": inspected["token"],
            "selections": [
                {"source": "native", "target": "native-copy", "categories": ["config", "memories"]}
            ],
        }
    )
    assert applied["ok"] is True
    assert (hermes_root / "profiles" / "native-copy" / "memories" / "MEMORY.md").is_file()
    assert not (hermes_root / "profiles" / "native-copy" / ".env").exists()
    assert not (hermes_root / "profiles" / "native-copy" / "cache").exists()


def test_import_inspect_reads_section_from_profile_yaml_in_native_archive(hermes_root, tmp_path):
    service = Service(hermes_root)
    archive = tmp_path / "sectioned.zip"
    with zipfile.ZipFile(archive, "w") as zf:
        zf.writestr(
            "native/profile.yaml",
            'display_name: "Native Bot"\n'
            'description: "Native description"\n'
            "ui_meta:\n"
            "  hermes-bots:\n"
            "    sectionId: helpers\n"
            "    sectionName: Помощники\n",
        )
        zf.writestr("native/config.yaml", "model: {}\n")
    inspected = service.inspect_path(str(archive))
    profile = inspected["profiles"][0]
    assert profile["sourceName"] == "native"
    assert profile["displayName"] == "Native Bot"
    assert profile["description"] == "Native description"
    assert profile["sectionId"] == "helpers"
    assert profile["sectionName"] == "Помощники"


def test_import_inspect_keeps_section_when_config_category_is_not_exported(hermes_root):
    service = Service(hermes_root)
    exported = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["memories"],
            "format": "zip",
            "fileName": "memories-only",
        }
    )
    inspected = _upload(service, Path(exported["archive"]))
    profile = inspected["profiles"][0]
    assert profile["sectionId"] == "clients"
    assert profile["sectionName"] == "Clients & Partners"


def test_import_random_archive_is_rejected(hermes_root, tmp_path):
    service = Service(hermes_root)
    bad = tmp_path / "not-an-archive.tar.gz"
    bad.write_bytes(b"hello")
    with pytest.raises(PluginError) as exc:
        service.inspect_path(str(bad))
    assert exc.value.code == "archive_invalid"
    unknown = tmp_path / "file.rar"
    unknown.write_bytes(b"hello")
    with pytest.raises(PluginError) as exc:
        service.inspect_path(str(unknown))
    assert exc.value.code == "format_unsupported"


def test_import_rejects_path_traversal_and_symlinks(hermes_root, tmp_path):
    service = Service(hermes_root)
    evil = tmp_path / "evil.tar.gz"
    with tarfile.open(evil, "w:gz") as tf:
        for name in ("evil/config.yaml", "evil/../../escape.txt"):
            data = b"x"
            info = tarfile.TarInfo(name)
            info.size = len(data)
            tf.addfile(info, io.BytesIO(data))
    with pytest.raises(PluginError) as exc:
        service.inspect_path(str(evil))
    assert exc.value.code == "archive_unsafe"

    link = tmp_path / "link.tar.gz"
    with tarfile.open(link, "w:gz") as tf:
        info = tarfile.TarInfo("link/config.yaml")
        data = b"x"
        info.size = len(data)
        tf.addfile(info, io.BytesIO(data))
        sym = tarfile.TarInfo("link/evil")
        sym.type = tarfile.SYMTYPE
        sym.linkname = "/etc/passwd"
        tf.addfile(sym)
    with pytest.raises(PluginError) as exc:
        service.inspect_path(str(link))
    assert exc.value.code == "archive_unsafe"

    evil_zip = tmp_path / "evil.zip"
    with zipfile.ZipFile(evil_zip, "w") as zf:
        zf.writestr("evil/config.yaml", "x: 1\n")
        zf.writestr("../escape.txt", "x")
    with pytest.raises(PluginError) as exc:
        service.inspect_path(str(evil_zip))
    assert exc.value.code == "archive_unsafe"


def test_import_conflicts_and_validation(hermes_root):
    service = Service(hermes_root)
    exported = service.export_profiles(
        {
            "profiles": ["work"],
            "categories": ["config", "memories"],
            "format": "zip",
            "fileName": "conflict",
        }
    )
    inspected = _upload(service, Path(exported["archive"]))
    token = inspected["token"]
    with pytest.raises(PluginError) as exc:
        service.apply_import(
            {
                "token": token,
                "selections": [{"source": "work", "target": "work", "categories": ["config"]}],
            }
        )
    assert exc.value.code == "profile_exists"
    with pytest.raises(PluginError) as exc:
        service.apply_import(
            {
                "token": token,
                "selections": [{"source": "work", "target": "default", "categories": ["config"]}],
            }
        )
    assert exc.value.code == "profile_reserved"
    with pytest.raises(PluginError) as exc:
        service.apply_import(
            {
                "token": token,
                "selections": [{"source": "missing", "target": "x", "categories": ["config"]}],
            }
        )
    assert exc.value.code == "import_profile_missing"
    with pytest.raises(PluginError) as exc:
        service.apply_import({"token": token, "selections": []})
    assert exc.value.code == "import_no_profiles"
    with pytest.raises(PluginError) as exc:
        service.apply_import(
            {
                "token": "nope",
                "selections": [{"source": "work", "target": "x"}],
            }
        )
    assert exc.value.code == "import_token_invalid"


def test_import_without_identity_seeds_profile_yaml(hermes_root, tmp_path):
    service = Service(hermes_root)
    archive = tmp_path / "memories-only.zip"
    with zipfile.ZipFile(archive, "w") as zf:
        zf.writestr("memories-only/memories/MEMORY.md", "just a memory\n")
    inspected = service.inspect_path(str(archive))
    applied = service.apply_import(
        {
            "token": inspected["token"],
            "selections": [
                {"source": "memories-only", "target": "memories-only-copy", "categories": ["memories"]}
            ],
        }
    )
    result = applied["imported"][0]
    assert result["seededIdentity"] is True
    assert "identity_seeded" in result["warnings"]
    target = hermes_root / "profiles" / "memories-only-copy"
    assert "memories-only-copy" in (target / "profile.yaml").read_text(encoding="utf-8")
    listed = [item["name"] for item in service.list_profiles()["items"]]
    assert "memories-only-copy" in listed


def test_inspect_expired_token(hermes_root, tmp_path, monkeypatch):
    service = Service(hermes_root)
    archive = tmp_path / "x.zip"
    with zipfile.ZipFile(archive, "w") as zf:
        zf.writestr("x/config.yaml", "x: 1\n")
    inspected = service.inspect_path(str(archive))
    meta = hermes_root / "plugin-data" / "hermes-profile-transfer" / "imports" / f"{inspected['token']}.json"
    data = __import__("json").loads(meta.read_text(encoding="utf-8"))
    data["expiresAt"] = 0
    meta.write_text(__import__("json").dumps(data), encoding="utf-8")
    with pytest.raises(PluginError) as exc:
        service.apply_import(
            {
                "token": inspected["token"],
                "selections": [{"source": "x", "target": "x-copy"}],
            }
        )
    assert exc.value.code == "import_token_invalid"
