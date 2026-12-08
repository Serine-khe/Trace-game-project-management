"""Token checks done here, locally: the auth-service's public key (found through
Consul, fetched once) verifies each token's signature, so a request never
waits on another service just to know who is asking."""
from __future__ import annotations

import os
import threading
from types import SimpleNamespace

import jwt
import requests
from rest_framework import permissions
from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed

from trace_common import consul

_key: str | None = None
_lock = threading.Lock()


def public_key() -> str | None:
    """The auth-service public key: from AUTH_URL if set, else found in Consul."""
    global _key
    if _key:
        return _key
    with _lock:
        if _key:
            return _key
        base = os.environ.get("AUTH_URL")
        if not base:
            found = consul.discover("auth-service")
            if not found:
                return None
            base = f"http://{found[0]}:{found[1]}"
        try:
            r = requests.get(f"{base.rstrip('/')}/api/auth/public-key", timeout=3)
            r.raise_for_status()
            _key = r.json()["public_key"]
        except requests.RequestException:
            return None
    return _key


class JWTAuthentication(BaseAuthentication):
    def authenticate(self, request):
        header = request.headers.get("Authorization", "")
        if not header.startswith("Bearer "):
            return None
        key = public_key()
        if not key:
            raise AuthenticationFailed("The login service cannot be reached right now.")
        try:
            claims = jwt.decode(header[7:], key, algorithms=["RS256"], issuer="trace-auth", options={"require": ["exp", "user_id"]})
        except jwt.ExpiredSignatureError:
            raise AuthenticationFailed("Token expired.")
        except jwt.InvalidTokenError:
            raise AuthenticationFailed("Invalid token.")
        if claims.get("token_type") != "access":
            raise AuthenticationFailed("Use an access token.")
        user = SimpleNamespace(
            id=int(claims["user_id"]),
            username=claims.get("username", ""),
            role=claims.get("role", "player"),
            is_authenticated=True,
        )
        return user, claims

    def authenticate_header(self, request):
        return "Bearer"


class IsPlayer(permissions.BasePermission):
    """Any logged-in user (players and teachers)."""

    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, "is_authenticated", False))


class IsTeacher(permissions.BasePermission):
    message = "Teachers only."

    def has_permission(self, request, view):
        return bool(request.user and getattr(request.user, "role", None) == "teacher")


class TeacherWritesOthersRead(permissions.BasePermission):
    """Everyone logged in can read; only teachers can create, change or delete."""

    def has_permission(self, request, view):
        if not IsPlayer().has_permission(request, view):
            return False
        return request.method in permissions.SAFE_METHODS or request.user.role == "teacher"
