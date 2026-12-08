"""game-service settings. Everything that differs between machines comes from
the environment (see backend/.env.example)."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-only-not-secret-game")
DEBUG = os.environ.get("DJANGO_DEBUG", "0") == "1"
ALLOWED_HOSTS = ["*"]

INSTALLED_APPS = [
    "django.contrib.contenttypes",
    "rest_framework",
    "game",
]
MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "django.middleware.common.CommonMiddleware",
]
ROOT_URLCONF = "game_service.urls"
WSGI_APPLICATION = "game_service.wsgi.application"

if os.environ.get("DB_HOST"):
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "HOST": os.environ["DB_HOST"],
            "PORT": os.environ.get("DB_PORT", "5432"),
            "NAME": os.environ.get("DB_NAME", "trace_game"),
            "USER": os.environ.get("DB_USER", "trace"),
            "PASSWORD": os.environ.get("DB_PASSWORD", "trace"),
        }
    }
else:
    DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": BASE_DIR / "game.sqlite3"}}

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"
USE_TZ = True
TIME_ZONE = "Africa/Algiers"

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": ["game.auth.JWTAuthentication"],
    "DEFAULT_PERMISSION_CLASSES": ["game.auth.IsPlayer"],
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
    "UNAUTHENTICATED_USER": None,
}

RABBITMQ_URL = os.environ.get("RABBITMQ_URL", "amqp://trace:trace@rabbitmq:5672/%2F")
QUERY_TIMEOUT_S = float(os.environ.get("QUERY_TIMEOUT_S", "8"))
