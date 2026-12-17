from __future__ import annotations

import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
DASHBOARD = ROOT / "dashboard"
if str(DASHBOARD) not in sys.path:
    sys.path.insert(0, str(DASHBOARD))


def write_tree(base: Path, files: dict[str, str | bytes]) -> None:
    for rel, content in files.items():
        path = base / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        if isinstance(content, bytes):
            path.write_bytes(content)
        else:
            path.write_text(content, encoding="utf-8", newline="\n")


@pytest.fixture()
def hermes_root(tmp_path: Path) -> Path:
    root = tmp_path / "hermes"
    root.mkdir()
    write_tree(
        root,
        {
            "config.yaml": "model:\n  default: test-model\napi_key: sk-test-1234567890abcdefghijklmnop\n",
            "SOUL.md": "# Default soul\n",
            "profile.yaml": 'display_name: "Main"\ndescription: "Default profile"\n',
            "memories/MEMORY.md": "remember default\n",
            "skills/alpha/SKILL.md": "# alpha\n",
            "plugins/demo/plugin.yaml": "name: demo\n",
            ".env": "OPENAI_API_KEY=sk-test-1234567890abcdefghijklmnop\n",
            "auth.json": '{"token":"secret"}\n',
            "cache/big.bin": b"x" * 100,
            "logs/gateway.log": "log\n",
            "hermes-agent/README.md": "app checkout\n",
            "profiles/work/config.yaml": "model:\n  default: work-model\n",
            "profiles/work/SOUL.md": "# Work\n",
            "profiles/work/profile.yaml": (
                'display_name: "Work"\n'
                'description: "Work profile"\n'
                "ui_meta:\n"
                "  hermes-bots:\n"
                "    title: Work Bot\n"
                "    sectionId: clients\n"
                '    sectionName: "Clients & Partners"\n'
            ),
            "profiles/work/memories/MEMORY.md": "work memory\n",
            "profiles/work/skills/beta/SKILL.md": "# beta\n",
            "profiles/work/plugins/hello/plugin.yaml": "name: hello\n",
            "profiles/work/sessions/s1.json": '{"id":1}\n',
            "profiles/work/state.db": b"sqlite-fake",
            "profiles/work/cron/jobs.json": "[]\n",
            "profiles/work/workspace/note.txt": "hello note\n",
            "profiles/work/workspace/meetings/node_token.json": '{"token":"secret-meeting-token"}\n',
            "profiles/work/skins/dark/theme.yaml": "name: dark\n",
            "profiles/work/.env": "WORK_SECRET=super-secret-value\n",
            "profiles/work/auth.json": '{"token":"work-secret"}\n',
            "profiles/work/home/.ssh/id_rsa": "PRIVATE KEY\n",
            "profiles/work/cache/tmp.bin": b"z" * 100,
            "profiles/work/logs/app.log": "log\n",
            "profiles/work/local_note.md": "custom file\n",
            "profiles/work/__pycache__/x.pyc": b"pyc",
            "profiles/personal/config.yaml": "model:\n  default: personal-model\n",
            "profiles/personal/SOUL.md": "# Personal\n",
            "profiles/personal/profile.yaml": (
                'display_name: "Personal"\n'
                'description: "Personal assistant"\n'
                "ui_meta:\n"
                "  hermes-bots:\n"
                "    sectionId: core\n"
                "    sectionName: Core\n"
            ),
            "profiles/shell-only/notes.txt": "not a profile\n",
        },
    )
    write_tree(root / "profiles" / "gone", {"config.yaml": "x: 1\n"})
    (root / "profiles" / ".deleted").mkdir(parents=True, exist_ok=True)
    (root / "profiles" / ".deleted" / "gone").write_text("deleted\n", encoding="utf-8")
    return root
