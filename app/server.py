#!/usr/bin/env python3
"""Local demo server for Steady.

Serves the files in this folder and exchanges your Anam API key
for a short-lived session token. The API key never goes to the browser.
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 8000
APP_DIR = Path(__file__).resolve().parent
ANAM_SESSION_URL = "https://api.anam.ai/v1/auth/session-token"
# Never serve secrets or the server itself.
HIDDEN_NAMES = {".env", ".env.example", ".gitignore", "server.py"}


def load_dotenv(path: Path) -> None:
    """Read KEY=VALUE lines from a .env file without overriding real env vars."""
    if not path.is_file():
        return
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as exc:
        print(f"Could not read {path}: {exc}", file=sys.stderr)
        return

    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if line.startswith("export "):
            line = line[7:].strip()
        if "=" not in line:
            continue
        key, _, value = line.partition("=")
        key = key.strip()
        value = value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in {"'", '"'}:
            value = value[1:-1]
        if key and key not in os.environ:
            os.environ[key] = value


def send_json(handler: SimpleHTTPRequestHandler, status: int, payload: dict) -> None:
    body = json.dumps(payload).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, format: str, *args) -> None:
        sys.stderr.write("%s - %s\n" % (self.address_string(), format % args))

    def _is_hidden(self) -> bool:
        name = Path(self.path.split("?", 1)[0]).name
        return name in HIDDEN_NAMES or name.startswith(".")

    def do_GET(self) -> None:
        if self._is_hidden():
            send_json(self, 404, {"error": "not_found", "message": "That file is not available."})
            return
        super().do_GET()

    def do_HEAD(self) -> None:
        if self._is_hidden():
            send_json(self, 404, {"error": "not_found", "message": "That file is not available."})
            return
        super().do_HEAD()

    def do_POST(self) -> None:
        path = self.path.split("?", 1)[0]
        if path == "/api/session-token":
            self.handle_session_token()
            return
        send_json(self, 404, {"error": "not_found", "message": "Unknown endpoint."})

    def handle_session_token(self) -> None:
        # Drain any request body so the connection stays clean.
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length:
            self.rfile.read(length)

        api_key = os.environ.get("ANAM_API_KEY", "").strip()
        persona_id = os.environ.get("ANAM_PERSONA_ID", "").strip()

        if not api_key:
            send_json(
                self,
                503,
                {
                    "error": "missing_api_key",
                    "message": "ANAM_API_KEY is not set. Copy .env.example to .env and add your Anam API key.",
                },
            )
            return

        if not persona_id:
            send_json(
                self,
                503,
                {
                    "error": "missing_persona_id",
                    "message": "ANAM_PERSONA_ID is not set. Copy .env.example to .env and add Mia's persona ID from Anam Lab.",
                },
            )
            return

        payload = json.dumps({"personaConfig": {"personaId": persona_id}}).encode("utf-8")
        request = urllib.request.Request(
            ANAM_SESSION_URL,
            data=payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}",
            },
        )

        try:
            with urllib.request.urlopen(request, timeout=15) as response:
                raw = response.read().decode("utf-8", "replace")
                data = json.loads(raw) if raw else {}
        except urllib.error.HTTPError as exc:
            send_json(
                self,
                502,
                {
                    "error": "anam_error",
                    "message": "Anam could not create a session token. Check your API key and persona ID.",
                    "status": exc.code,
                },
            )
            return
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError):
            send_json(
                self,
                502,
                {
                    "error": "anam_unreachable",
                    "message": "Could not reach Anam to create a session token. Check your internet connection and try again.",
                },
            )
            return

        token = data.get("sessionToken") if isinstance(data, dict) else None
        if not token:
            send_json(
                self,
                502,
                {
                    "error": "invalid_response",
                    "message": "Anam did not return a session token.",
                },
            )
            return

        send_json(self, 200, {"sessionToken": token})


def main() -> None:
    load_dotenv(APP_DIR / ".env")
    has_key = bool(os.environ.get("ANAM_API_KEY", "").strip())
    has_persona = bool(os.environ.get("ANAM_PERSONA_ID", "").strip())

    server = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(flush=True)
    print("Steady is running.", flush=True)
    print("Open this in Chrome:  http://localhost:8000", flush=True)
    if has_key and has_persona:
        print("Anam: API key and persona ID found.", flush=True)
    elif has_key:
        print("Anam: API key found, but ANAM_PERSONA_ID is missing. Mia will fall back to the device voice.", flush=True)
    else:
        print("Anam: no API key yet. The app will still run; Mia will fall back to the device voice.", flush=True)
    print("Press Ctrl+C to stop.", flush=True)
    print(flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.", flush=True)
        server.server_close()


if __name__ == "__main__":
    main()
