from __future__ import annotations

import json
import pathlib
import tomllib

import yaml

from hermes_profile_transfer.constants import VERSION

ROOT = pathlib.Path(__file__).resolve().parents[2]


def test_plugin_manifest_fields():
    manifest = yaml.safe_load((ROOT / "plugin.yaml").read_text(encoding="utf-8"))
    assert manifest["name"] == "hermes-profile-transfer"
    assert manifest["manifest_version"] == 2
    assert manifest["api_version"] == 1
    assert manifest["kind"] == "standalone"
    assert manifest["license"] == "MIT"
    assert manifest["author"] == "NemoKing1210"
    assert manifest["homepage"] == "https://github.com/NemoKing1210/hermes-profile-transfer"


def test_dashboard_manifest_matches_id():
    manifest = json.loads((ROOT / "dashboard/manifest.json").read_text(encoding="utf-8"))
    assert manifest == {"name": "hermes-profile-transfer", "api": "plugin_api.py"}


def test_version_matches_every_source():
    manifest = yaml.safe_load((ROOT / "plugin.yaml").read_text(encoding="utf-8"))
    pyproject = tomllib.loads((ROOT / "pyproject.toml").read_text(encoding="utf-8"))
    package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
    assert manifest["version"] == "1.0.5"
    assert manifest["version"] == pyproject["project"]["version"]
    assert manifest["version"] == package["version"]
    assert manifest["version"] == VERSION


def test_runtime_package_is_stdlib_only():
    package = ROOT / "dashboard" / "hermes_profile_transfer"
    forbidden = ("fastapi", "httpx", "requests", "yaml", "pydantic", "dateutil")
    for path in package.rglob("*.py"):
        source = path.read_text(encoding="utf-8")
        for module in forbidden:
            assert f"import {module}" not in source, f"{path.name} imports {module}"
            assert f"from {module}" not in source, f"{path.name} imports {module}"
