from django.urls import include, path

from accounts.views import health

urlpatterns = [
    path("health", health),
    path("api/auth/", include("accounts.urls")),
]
