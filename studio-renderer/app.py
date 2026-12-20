"""Optional owner-hosted renderer: original AI still life -> silent 10s portrait MP4.

Run one application process; use persistent CACHE_DIR to preserve idempotency.
The endpoint is called by Streetgram's durable studio job, never by browsers.
"""
import base64
import binascii
import hashlib
import hmac
import json
import os
import subprocess
import tempfile
import threading
import time
from pathlib import Path
from urllib.request import Request, urlopen

from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from typing import Literal

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
lock = threading.Lock()
MAX_INPUT = 12 * 1024 * 1024
MODEL = "@cf/black-forest-labs/flux-1-schnell"


class Brief(BaseModel):
    prompt: str = Field(min_length=20, max_length=600)
    durationSeconds: Literal[10]
    aspectRatio: Literal["9:16"]
    audio: Literal[False]


def generate_image(prompt: str) -> bytes:
    account = os.environ["CF_ACCOUNT_ID"]
    if len(account) != 32 or any(c not in "0123456789abcdef" for c in account.lower()):
        raise ValueError("Invalid account ID")
    request = Request(
        f"https://api.cloudflare.com/client/v4/accounts/{account}/ai/run/{MODEL}",
        data=json.dumps({"prompt": prompt, "steps": 4}).encode(),
        headers={"Authorization": "Bearer " + os.environ["CF_AI_TOKEN"], "Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(request, timeout=35) as response:
        payload = response.read(MAX_INPUT + 1)
        if len(payload) > MAX_INPUT:
            raise ValueError("Image response too large")
    result = json.loads(payload)
    image = base64.b64decode(result["result"]["image"], validate=True)
    if len(image) > 8 * 1024 * 1024 or not image.startswith(b"\xff\xd8") or not image.endswith(b"\xff\xd9"):
        raise ValueError("Invalid JPEG")
    return image


def animate(image: bytes, target: Path) -> None:
    with tempfile.TemporaryDirectory(dir=target.parent) as tmp:
        frame = Path(tmp) / "still.jpg"
        frame.write_bytes(image)
        video = Path(tmp) / "clip.mp4"
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin",
            "-i", str(frame), "-vf",
            "scale=1440:2560:force_original_aspect_ratio=increase,crop=1440:2560,"
            "zoompan=z='min(zoom+0.0005,1.13)':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=250:s=720x1280:fps=25",
            "-t", "10", "-an", "-c:v", "libx264", "-preset", "fast",
            "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(video),
        ], check=True, timeout=35, capture_output=True)
        if video.stat().st_size > 20 * 1024 * 1024:
            raise ValueError("Video exceeds limit")
        video.replace(target)


@app.post("/render")
def render(
    brief: Brief,
    authorization: str = Header(default=""),
    idempotency_key: str = Header(default="", max_length=128),
):
    token = os.environ.get("STUDIO_TOKEN", "")
    if not token or not hmac.compare_digest(authorization, "Bearer " + token):
        raise HTTPException(401, "Unauthorized")
    if not idempotency_key or not brief.prompt.startswith("Original illustrated fictional Malaysian slice-of-life still life:"):
        raise HTTPException(400, "Invalid studio request")
    if not lock.acquire(blocking=False):
        raise HTTPException(503, "Renderer busy; retry later")
    try:
        root = Path(os.environ.get("CACHE_DIR", "/cache"))
        root.mkdir(parents=True, exist_ok=True)
        key = hashlib.sha256(idempotency_key.encode()).hexdigest()
        target = root / (key + ".mp4")
        if not target.exists():
            # Keep storage bounded without deleting a file another request is streaming.
            for old in root.glob("*.mp4"):
                if old.stat().st_mtime < time.time() - 7 * 86400:
                    old.unlink(missing_ok=True)
            if sum(1 for _ in root.glob("*.mp4")) >= 128:
                raise HTTPException(503, "Renderer cache full")
            animate(generate_image(brief.prompt), target)
        target.touch(exist_ok=True)
        return FileResponse(target, media_type="video/mp4")
    except HTTPException:
        raise
    except (OSError, ValueError, KeyError, binascii.Error, subprocess.SubprocessError):
        raise HTTPException(502, "Media rendering failed") from None
    finally:
        lock.release()
