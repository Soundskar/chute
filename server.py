"""
Chute — signaling server for peer-to-peer file transfer.

This server does ONE job: introduce two devices to each other so they can open
a direct WebRTC connection. Once the handshake is done, every byte of every file
travels device-to-device and never touches this server. On a shared WiFi/hotspot
the connection routes over the local network, so it's fast and stays offline.

Run:
    pip install "fastapi" "uvicorn[standard]"
    python server.py
Then open http://localhost:8000 on the sender, and the same URL (or the share
link / QR) on the receiver.
"""

from __future__ import annotations

import asyncio
import secrets
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from starlette.websockets import WebSocketState

# --- tunables --------------------------------------------------------------
ROOM_TTL = 10 * 60          # drop a sender room nobody joined after 10 min
SWEEP_EVERY = 30            # how often the janitor runs (seconds)
ATTEMPT_WINDOW = 60         # sliding window for counting failed joins (seconds)
MAX_ATTEMPTS = 10           # failed joins allowed per IP within the window

HERE = Path(__file__).parent
FRONTEND = HERE / "index.html"
QR_LIB = HERE / "qrcode.min.js"

# code -> {"send": WebSocket | None, "recv": WebSocket | None, "created": float}
rooms: dict[str, dict] = {}

# ip -> [timestamps of recent failed join attempts]  (brute-force throttle)
failed_attempts: dict[str, list[float]] = {}


def new_code() -> str:
    """A 6-digit pairing code that isn't already in use."""
    while True:
        code = f"{secrets.randbelow(1_000_000):06d}"
        if code not in rooms:
            return code


def client_ip(ws: WebSocket) -> str:
    return ws.client.host if ws.client else "unknown"


def rate_limited(ip: str) -> bool:
    """True if this IP has failed too many joins in the recent window."""
    now = time.monotonic()
    hits = [t for t in failed_attempts.get(ip, []) if now - t < ATTEMPT_WINDOW]
    failed_attempts[ip] = hits
    return len(hits) >= MAX_ATTEMPTS


def record_failure(ip: str) -> None:
    failed_attempts.setdefault(ip, []).append(time.monotonic())


async def send_json(ws: WebSocket | None, payload: dict) -> None:
    if ws is not None and ws.client_state == WebSocketState.CONNECTED:
        try:
            await ws.send_json(payload)
        except Exception:
            pass


async def close_room(code: str, reason: str) -> None:
    """Tear a room down, notifying whoever's still connected."""
    room = rooms.pop(code, None)
    if not room:
        return
    for role in ("send", "recv"):
        ws = room.get(role)
        if ws is not None:
            await send_json(ws, {"type": "error", "reason": reason})
            try:
                await ws.close()
            except Exception:
                pass


async def janitor() -> None:
    """Periodically drop stale rooms and prune the throttle table."""
    while True:
        await asyncio.sleep(SWEEP_EVERY)
        now_wall = time.time()
        now_mono = time.monotonic()
        # Expire sender rooms that nobody ever joined.
        stale = [
            code for code, room in rooms.items()
            if room.get("recv") is None
            and now_wall - room.get("created", now_wall) > ROOM_TTL
        ]
        for code in stale:
            await close_room(code, "expired")
        # Forget IPs whose failures have all aged out.
        for ip in list(failed_attempts):
            failed_attempts[ip] = [
                t for t in failed_attempts[ip] if now_mono - t < ATTEMPT_WINDOW
            ]
            if not failed_attempts[ip]:
                failed_attempts.pop(ip, None)


@asynccontextmanager
async def lifespan(app: FastAPI):
    task = asyncio.create_task(janitor())
    try:
        yield
    finally:
        task.cancel()


app = FastAPI(lifespan=lifespan)


@app.get("/")
async def index() -> FileResponse:
    return FileResponse(FRONTEND)


@app.get("/qrcode.min.js")
async def qr_lib() -> FileResponse:
    # Bundled locally so QR codes work with zero internet.
    return FileResponse(QR_LIB, media_type="application/javascript")


@app.get("/health")
async def health() -> dict:
    return {"ok": True, "rooms": len(rooms)}


@app.websocket("/ws")
async def signaling(ws: WebSocket) -> None:
    await ws.accept()

    role = ws.query_params.get("role", "recv")
    code = ws.query_params.get("code", "")
    peer_role = "recv" if role == "send" else "send"
    ip = client_ip(ws)

    # --- join or create a room ---------------------------------------------
    if role == "send":
        code = new_code()
        rooms[code] = {"send": ws, "recv": None, "created": time.time()}
        await send_json(ws, {"type": "code", "code": code})
    else:
        # Throttle brute-force guessing of the 6-digit code.
        if rate_limited(ip):
            await send_json(ws, {"type": "error", "reason": "too-many-attempts"})
            await ws.close()
            return
        room = rooms.get(code)
        if not room:
            record_failure(ip)
            await send_json(ws, {"type": "error", "reason": "no-such-code"})
            await ws.close()
            return
        if room["recv"] is not None:
            record_failure(ip)
            await send_json(ws, {"type": "error", "reason": "room-full"})
            await ws.close()
            return
        room["recv"] = ws
        # Both sides are present — tell them to start the WebRTC handshake.
        await send_json(room["send"], {"type": "peer-joined"})
        await send_json(ws, {"type": "peer-joined"})

    # --- relay signaling messages between the two peers --------------------
    try:
        while True:
            msg = await ws.receive_json()
            room = rooms.get(code)
            if not room:
                break
            # Forward SDP offers/answers and ICE candidates to the other peer.
            await send_json(room.get(peer_role), msg)
    except WebSocketDisconnect:
        pass
    except Exception:
        pass
    finally:
        room = rooms.get(code)
        if room and room.get(role) is ws:
            room[role] = None
            await send_json(room.get(peer_role), {"type": "peer-left"})
            # Drop the room once nobody is left in it.
            if room.get("send") is None and room.get("recv") is None:
                rooms.pop(code, None)


if __name__ == "__main__":
    import os
    import uvicorn

    # host=0.0.0.0 so other devices on your WiFi/hotspot can reach it.
    # PORT comes from the hosting platform (Render/Railway/etc.) when deployed,
    # and falls back to 8000 for local runs.
    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run(app, host="0.0.0.0", port=port)
