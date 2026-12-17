from __future__ import annotations

from pathlib import Path

from hermes_profile_transfer import categories, redact


def test_credential_paths_are_case_insensitive_and_nested():
    assert categories.is_credential_path((".env",))
    assert categories.is_credential_path(("auth.json",))
    assert categories.is_credential_path(("home", ".ssh", "id_rsa"))
    assert categories.is_credential_path(("platforms", "Pairing", "x.json"))
    assert categories.is_credential_path(("workspace", "meetings", "node_token.json"))
    assert categories.is_credential_path(("config.yaml.bak-20260101T000000Z",))
    assert not categories.is_credential_path(("config.yaml",))
    assert not categories.is_credential_path(("workspace", "note.txt"))


def test_root_entry_categories():
    assert categories.category_for_entry("config.yaml", is_default_root=True) == "config"
    assert categories.category_for_entry("memories", is_default_root=False) == "memories"
    assert categories.category_for_entry("state.db", is_default_root=False) == "history"
    assert categories.category_for_entry(".env", is_default_root=False) == "secrets"
    assert categories.category_for_entry("random", is_default_root=False) == "customization"
    assert categories.category_for_entry("random", is_default_root=True) is None
    assert categories.category_for_entry("cache", is_default_root=False) is None
    assert categories.category_for_entry("logs", is_default_root=False) is None
    assert categories.category_for_entry("plugin-data", is_default_root=True) is None


def test_walk_profile_yields_files_and_reclassifies_nested_secrets(hermes_root):
    work = hermes_root / "profiles" / "work"
    entries = list(categories.walk_profile(work, is_default_root=False))
    rel_map = {entry.rel_path: entry.category for entry in entries}
    assert rel_map["config.yaml"] == "config"
    assert rel_map["memories/MEMORY.md"] == "memories"
    assert rel_map["skills/beta/SKILL.md"] == "skills"
    assert rel_map["sessions/s1.json"] == "history"
    assert rel_map["state.db"] == "history"
    assert rel_map["workspace/note.txt"] == "workspace"
    assert rel_map["workspace/meetings/node_token.json"] == "secrets"
    assert rel_map["skins/dark/theme.yaml"] == "customization"
    assert rel_map["local_note.md"] == "customization"
    assert rel_map[".env"] == "secrets"
    assert rel_map["home/.ssh/id_rsa"] == "secrets"
    assert "cache/tmp.bin" not in rel_map
    assert "logs/app.log" not in rel_map
    assert "__pycache__/x.pyc" not in rel_map


def test_default_root_walk_only_includes_known_surfaces(hermes_root):
    entries = list(categories.walk_profile(hermes_root, is_default_root=True))
    top = {entry.rel_parts[0] for entry in entries}
    assert "config.yaml" in top
    assert "memories" in top
    assert "skills" in top
    assert "hermes-agent" not in top
    assert "cache" not in top
    assert "profiles" not in top


def test_redaction_patterns():
    text = "api_key: sk-proj-abcdefghijklmnopqrstuvwx\npassword=hunter2secret\n"
    redacted = redact.redact_text(text)
    assert "sk-proj-abcdefghijklmnopqrstuvwx" not in redacted
    assert "hunter2secret" not in redacted
    assert "api_key:" in redacted
    assert redact.should_redact(Path("config.yaml"))
    assert redact.should_redact(Path(".cursorrules"))
    assert not redact.should_redact(Path("image.png"))
