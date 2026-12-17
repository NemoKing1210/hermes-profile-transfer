from __future__ import annotations

import pytest

from hermes_profile_transfer import paths, profiles
from hermes_profile_transfer.errors import PluginError


def test_hermes_root_reads_hermes_home(monkeypatch, tmp_path):
    custom = tmp_path / "custom-hermes"
    monkeypatch.setenv("HERMES_HOME", str(custom))
    monkeypatch.delenv("HERMES_PROFILE_TRANSFER_ROOT", raising=False)
    assert paths.hermes_root() == custom


def test_hermes_root_from_profile_path_resolves_root(monkeypatch, tmp_path):
    custom = tmp_path / "custom-hermes"
    monkeypatch.setenv("HERMES_HOME", str(custom / "profiles" / "work"))
    root = paths.hermes_root()
    assert root.name == "custom-hermes"


def test_data_dirs_are_under_root_plugin_data(hermes_root):
    assert paths.data_dir(hermes_root) == hermes_root / "plugin-data" / "hermes-profile-transfer"
    assert paths.exports_dir(hermes_root).is_dir()
    assert paths.imports_dir(hermes_root).is_dir()


def test_list_profiles_filters_and_metadata(hermes_root):
    items = profiles.list_profiles(hermes_root)
    names = [item["name"] for item in items]
    assert names == ["default", "personal", "work"]
    default = items[0]
    assert default["isDefault"] is True
    assert default["displayName"] == "Main"
    assert default["description"] == "Default profile"
    assert default["hasSecrets"] is True
    work = next(item for item in items if item["name"] == "work")
    assert work["displayName"] == "Work"
    assert work["categories"]["skills"]["files"] == 1
    assert work["categories"]["memories"]["files"] == 1
    assert work["categories"]["history"]["files"] == 2
    assert work["categories"]["secrets"]["files"] >= 3
    assert work["categories"]["customization"]["files"] >= 2
    # runtime entries and pycache are never counted
    assert work["categories"]["config"]["files"] == 3
    assert all(item["name"] != "shell-only" for item in items)
    assert all(item["name"] != "gone" for item in items)


def test_list_profiles_reads_bot_sections_from_profile_yaml(hermes_root):
    items = {item["name"]: item for item in profiles.list_profiles(hermes_root)}
    assert items["work"]["sectionId"] == "clients"
    assert items["work"]["sectionName"] == "Clients & Partners"
    assert items["personal"]["sectionId"] == "core"
    assert items["personal"]["sectionName"] == "Core"
    assert items["default"]["sectionId"] == ""
    assert items["default"]["sectionName"] == ""


def test_parse_profile_meta_handles_quotes_and_null_sections():
    meta = profiles.parse_profile_meta_text(
        'ui_meta:\n  hermes-bots:\n    sectionId: null\n    sectionName: "Team: Alpha"\n'
    )
    assert meta["section_id"] == ""
    assert meta["section_name"] == "Team: Alpha"
    assert meta["display_name"] == ""
    plain = profiles.parse_profile_meta_text("display_name: Main\nsectionId: ignored\n")
    assert plain["display_name"] == "Main"
    assert plain["section_id"] == ""


def test_profile_validation_and_suggestion(hermes_root):
    assert profiles.validate_name("Work") == "work"
    assert profiles.validate_name("default") == "default"
    with pytest.raises(PluginError) as exc:
        profiles.validate_name("default", allow_default=False)
    assert exc.value.code == "profile_reserved"
    with pytest.raises(PluginError):
        profiles.validate_name("bad name!")
    with pytest.raises(PluginError):
        profiles.validate_name("root")
    assert profiles.suggest_target_name(hermes_root, "work") == "work-imported"
    assert profiles.suggest_target_name(hermes_root, "brand-new") == "brand-new"
    assert profiles.suggest_target_name(hermes_root, "default") == "default-imported"
    assert profiles.suggest_target_name(hermes_root, "Bad Name") == "bad-name"


def test_get_profile_missing_raises(hermes_root):
    with pytest.raises(PluginError) as exc:
        profiles.get_profile(hermes_root, "missing")
    assert exc.value.code == "profile_not_found"
    assert exc.value.status == 404


def test_profile_dir_refuses_traversal(hermes_root):
    with pytest.raises(ValueError):
        paths.profile_dir(hermes_root, "../escape")


def test_profile_exists_sees_any_directory(hermes_root):
    assert profiles.profile_exists(hermes_root, "work")
    assert profiles.profile_exists(hermes_root, "shell-only")
    assert profiles.profile_exists(hermes_root, "default")
    assert not profiles.profile_exists(hermes_root, "nope")
    assert not profiles.profile_exists(hermes_root, "bad/name")
