# Chute

https://chute-2tnm.onrender.com/

Direct, device-to-device file transfer over WebRTC — a leaner, faster take on
Send Anywhere. Pair with a 6-digit code (or QR / link), then files stream
**straight between the two devices**. Nothing is stored on a server; the server
only introduces the two peers and then steps out of the way.

## Run it

```bash
pip install "fastapi" "uvicorn[standard]"
python server.py
```

Open **http://localhost:8000** on the sending device.

## Test it on two devices (the real thing)

1. Put both devices on the **same WiFi** (or turn one into a hotspot and join it
   from the other).
2. Find your machine's LAN IP (e.g. `192.168.1.42`).
3. On the sender, open `http://<that-ip>:8000`, pick files → **Create a chute**.
4. On the receiver, scan the QR, open the link, or type the 6-digit code.
5. Watch it fly — on a shared network the transfer routes over the LAN.

The server already listens on `0.0.0.0`, so other devices on the network can
reach it once the port is open.

## Why it beats the original (v1)

- **Multiple files at once** with per-file *and* total progress.
- **Three ways to pair** from one session: 6-digit code, QR, and share link.
- **Live speed + ETA**, plus a channel view where amber = you're sending and
  teal = you're receiving — the colour tells you the direction of flow.
- **Text / link snippets**, not just files.
- **No account, no ads, no forced 10-minute countdown** — and fully
  self-hostable.

## Honest limits (and the roadmap to close them)

- **Signaling needs a reachable server.** The handshake goes through it; only
  after that do bytes go peer-to-peer. Self-host on your LAN for offline use.
- **No TURN server**, so a few transfers between devices behind strict/symmetric
  NATs on the open internet may fail to connect. Same-network transfers are
  unaffected. *Next: add a TURN relay as a fallback.*

### Recently hardened

- **Brute-forcing the 6-digit code is throttled.** The server rate-limits failed
  join attempts per IP (10 per minute), so codes can't be guessed en masse.
- **Idle chutes expire.** A sender room nobody joins is dropped after 10 minutes
  by a background janitor, instead of lingering forever.
- **Big files stream straight to disk.** On browsers with the File System Access
  API (Chromium), the receiver picks a folder and chunks are written directly to
  disk — memory stays flat even for multi-GB files. Safari/Firefox fall back to
  the in-memory blob download automatically.
- **The QR generator is bundled** (`qrcode.min.js`, served locally by the app),
  so QR codes work with zero internet.

### Further roadmap

- One sender → **many receivers** at once (the server's room model is already
  built for it).
- **Resumable** transfers after a dropped connection.
- **Installable PWA** so it feels like a native app on the home screen.
- Optional **passphrase-derived encryption layer** on top of WebRTC's built-in
  DTLS, for the paranoid.
- Port the front-end to **React** if you want to fold it into a larger app
  (the transfer engine is framework-agnostic and drops in cleanly).

## Files

- `server.py` — FastAPI + WebSocket signaling server (also serves the app).
- `index.html` — the whole client: UI + WebRTC transfer engine, no build step.
- `qrcode.min.js` — bundled QR generator, served locally so QR works offline.
