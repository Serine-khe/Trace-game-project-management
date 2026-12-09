from django.urls import path
from rest_framework.routers import SimpleRouter

from . import views

router = SimpleRouter(trailing_slash=False)
router.register("cases", views.CaseViewSet, basename="case")
router.register("progress", views.ProgressViewSet, basename="progress")
router.register("attempts", views.AttemptViewSet, basename="attempt")

urlpatterns = [
    path("health", views.health),  # through Traefik: shows which instance answered
    path("leaderboard", views.leaderboard),
    path("public/cases", views.cases_public),
    *router.urls,
]
