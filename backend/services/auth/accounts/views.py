from django.conf import settings
from django.contrib.auth import get_user_model
from django.http import JsonResponse
from rest_framework import mixins, permissions, status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import Account, role_of
from .serializers import LoginSerializer, RegisterSerializer, UserSerializer, add_claims

User = get_user_model()


class IsTeacher(permissions.BasePermission):
    message = "Teachers only."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and role_of(request.user) == Account.TEACHER)


def tokens_for(user) -> dict:
    refresh = add_claims(RefreshToken.for_user(user), user)
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


def health(_request):
    return JsonResponse({"status": "ok", "service": "auth-service"})


class LoginView(TokenObtainPairView):
    """POST {username, password} -> {access, refresh}"""

    serializer_class = LoginSerializer


@api_view(["POST"])
@permission_classes([permissions.AllowAny])
def register(request):
    """POST {username, password} -> a new player account, logged in."""
    s = RegisterSerializer(data=request.data)
    s.is_valid(raise_exception=True)
    user = s.save()
    return Response({**tokens_for(user), "user": UserSerializer(user).data}, status=status.HTTP_201_CREATED)


@api_view(["GET"])
def me(request):
    return Response(UserSerializer(request.user).data)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def public_key(_request):
    """The key other services use to check tokens themselves (no call back here)."""
    return Response({"algorithm": "RS256", "issuer": "trace-auth", "public_key": settings.PUBLIC_KEY})


class UserViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.UpdateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    """Teachers manage accounts: list, see, change role, delete."""

    queryset = User.objects.select_related("account").order_by("username")
    serializer_class = UserSerializer
    permission_classes = [IsTeacher]
