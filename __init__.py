"""Agent half of the hermes-profile-transfer plugin.

The desktop page lives in ``desktop/plugin.js`` and its HTTP API behind
``dashboard/plugin_api.py``. The plugin is UI-first: ``register`` is a no-op so
enabling it exposes the backend routes and register nothing into chat tools.
"""

from __future__ import annotations

import sys
from pathlib import Path

_DASHBOARD = Path(__file__).resolve().parent / "dashboard"
if str(_DASHBOARD) not in sys.path:
    sys.path.insert(0, str(_DASHBOARD))


def register(ctx) -> None:
    """Register the plugin with Hermes.

    The plugin contributes a desktop page and backend API only; it deliberately
    adds no slash command or agent tool.
    """
