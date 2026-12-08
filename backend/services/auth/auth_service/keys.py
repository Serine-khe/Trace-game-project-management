"""The RSA key pair that signs tokens. Only this service holds the private key;
other services get the public key (GET /api/auth/public-key) and verify
tokens locally, without calling back here for every request."""
from __future__ import annotations

import os
from pathlib import Path

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa

KEY_DIR = Path(os.environ.get("JWT_KEY_DIR", "/keys"))


def load_or_create() -> tuple[str, str]:
    KEY_DIR.mkdir(parents=True, exist_ok=True)
    private_path, public_path = KEY_DIR / "private.pem", KEY_DIR / "public.pem"
    if not private_path.exists():
        key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
        private_path.write_bytes(
            key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
        )
        public_path.write_bytes(
            key.public_key().public_bytes(serialization.Encoding.PEM, serialization.PublicFormat.SubjectPublicKeyInfo)
        )
    return private_path.read_text(), public_path.read_text()
