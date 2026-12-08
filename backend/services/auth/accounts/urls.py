from django.urls import path
from rest_framework.routers import SimpleRouter
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

router = SimpleRouter(trailing_slash=False)
router.register("users", views.UserViewSet, basename="user")

urlpatterns = [
    path("register", views.register),
    path("login", views.LoginView.as_view()),
    path("refresh", TokenRefreshView.as_view()),
    path("me", views.me),
    path("public-key", views.public_key),
    *router.urls,
]
