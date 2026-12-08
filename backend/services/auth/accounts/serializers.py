from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Account, role_of

User = get_user_model()


def add_claims(token, user):
    """What other services need to know, inside the signed token."""
    token["username"] = user.username
    token["role"] = role_of(user)
    return token


class LoginSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        return add_claims(super().get_token(user), user)


class RegisterSerializer(serializers.Serializer):
    username = serializers.RegexField(r"^[\w.@+-]{3,30}$", error_messages={"invalid": "3 to 30 letters, digits or . @ + - _"})
    password = serializers.CharField(write_only=True)

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError("This name is already taken.")
        return value

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, data):
        user = User.objects.create_user(username=data["username"], password=data["password"])
        Account.objects.create(user=user, role=Account.PLAYER)
        return user


class UserSerializer(serializers.ModelSerializer):
    role = serializers.ChoiceField(choices=Account.ROLES, source="account.role")

    class Meta:
        model = User
        fields = ["id", "username", "role", "date_joined", "last_login"]
        read_only_fields = ["id", "username", "date_joined", "last_login"]

    def update(self, user, data):
        role = data.get("account", {}).get("role")
        if role:
            Account.objects.update_or_create(user=user, defaults={"role": role})
        return user
