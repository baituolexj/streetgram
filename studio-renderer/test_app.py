import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient

import app


class RendererTests(unittest.TestCase):
    def test_authenticated_idempotent_request(self):
        body = {"prompt": "Original illustrated fictional Malaysian slice-of-life still life: a cup of coffee.", "durationSeconds": 10, "aspectRatio": "9:16", "audio": False}
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {"STUDIO_TOKEN": "test-only", "CACHE_DIR": tmp}):
            client = TestClient(app.app)
            self.assertEqual(client.post("/render", json=body).status_code, 401)
            with patch.object(app, "generate_image", return_value=b"image") as generate, patch.object(app, "animate", side_effect=lambda _, target: Path(target).write_bytes(b"video")) as animate:
                headers = {"Authorization": "Bearer test-only", "Idempotency-Key": "test-id"}
                for _ in range(2):
                    response = client.post("/render", json=body, headers=headers)
                    self.assertEqual(response.status_code, 200)
                    self.assertEqual(response.content, b"video")
                generate.assert_called_once()
                animate.assert_called_once()


if __name__ == "__main__":
    unittest.main()
