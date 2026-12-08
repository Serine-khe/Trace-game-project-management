from django.urls import include, path

from game.views import health

urlpatterns = [
    path("health", health),
    path("api/game/", include("game.urls")),
]
