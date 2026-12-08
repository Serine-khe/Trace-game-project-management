from django.conf import settings
from django.db import models


class Account(models.Model):
    """A user's role. Players play the cases; teachers also see every player's
    progress and manage the cases and accounts."""

    PLAYER = "player"
    TEACHER = "teacher"
    ROLES = [(PLAYER, "Player"), (TEACHER, "Teacher")]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="account")
    role = models.CharField(max_length=10, choices=ROLES, default=PLAYER)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return f"{self.user.username} ({self.role})"


def role_of(user) -> str:
    account = getattr(user, "account", None)
    return account.role if account else Account.PLAYER
