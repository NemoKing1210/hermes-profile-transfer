from __future__ import annotations

from pathlib import Path

import plugin_api
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from hermes_profile_transfer.service import Service


@pytest.fixture()
def client(hermes_root, monkeypatch):
    service = Service(hermes_root)
    monkeypatch.setattr(plugin_api, "get_service", lambda: service)
    app = FastAPI()
    app.include_router(plugin_api.router, prefix="/api/plugins/hermes-profile-transfer")
    return TestClient(app), service


def test_health_and_profiles_routes(client):
    http, _service = client
    health = http.get("/api/plugins/hermes-profile-transfer/health")
    assert health.status_code == 200
    body = health.json()
    assert body["ok"] is True
    assert body["pluginId"] == "hermes-profile-transfer"
    assert "tar.gz" in body["formats"]
    profiles = http.get("/api/plugins/hermes-profile-transfer/profiles")
    assert profiles.status_code == 200
    names = [item["name"] for item in profiles.json()["items"]]
    assert names == ["default", "personal", "work"]


def test_export_upload_inspect_apply_routes(client):
    http, _service = client
    export = http.post(
        "/api/plugins/hermes-profile-transfer/export",
        json={
            "profiles": ["work"],
            "categories": ["config", "memories"],
            "format": "zip",
            "fileName": "route-export",
        },
    )
    assert export.status_code == 200
    body = export.json()
    archive = Path(body["archive"])
    assert archive.is_file()

    with open(archive, "rb") as fh:
        upload = http.post(
            "/api/plugins/hermes-profile-transfer/import/inspect-upload",
            files={"file": ("route-export.zip", fh, "application/zip")},
        )
    assert upload.status_code == 200
    inspected = upload.json()
    assert inspected["profiles"][0]["sourceName"] == "work"
    token = inspected["token"]

    applied = http.post(
        "/api/plugins/hermes-profile-transfer/import/apply",
        json={
            "token": token,
            "selections": [{"source": "work", "target": "route-copy", "categories": ["config"]}],
        },
    )
    assert applied.status_code == 200
    assert applied.json()["profiles"] == ["route-copy"]

    exports = http.get("/api/plugins/hermes-profile-transfer/exports")
    assert exports.status_code == 200
    assert [item["name"] for item in exports.json()["items"]] == ["route-export.zip"]
    deleted = http.delete("/api/plugins/hermes-profile-transfer/exports/route-export.zip")
    assert deleted.status_code == 200
    history = http.get("/api/plugins/hermes-profile-transfer/history")
    assert history.json()["items"][0]["action"] == "import"


def test_routes_return_structured_errors(client, tmp_path):
    http, _service = client
    bad = http.post(
        "/api/plugins/hermes-profile-transfer/export",
        json={"profiles": ["missing"], "categories": ["config"]},
    )
    assert bad.status_code == 404
    assert bad.json()["code"] == "profile_not_found"

    bad_upload = http.post(
        "/api/plugins/hermes-profile-transfer/import/inspect-upload",
        files={"file": ("file.rar", b"nope", "application/octet-stream")},
    )
    assert bad_upload.status_code == 400
    assert bad_upload.json()["code"] == "format_unsupported"

    missing_path = http.post(
        "/api/plugins/hermes-profile-transfer/import/inspect",
        json={"path": str(tmp_path / "nope.zip")},
    )
    assert missing_path.status_code == 404
    assert missing_path.json()["code"] == "archive_not_found"

    diagnostics = http.get("/api/plugins/hermes-profile-transfer/diagnostics")
    assert diagnostics.status_code == 200
    assert diagnostics.json()["exportCount"] == 0
