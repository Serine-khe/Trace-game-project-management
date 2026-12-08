"""game-service data. Users live in auth-service: here a player is just the
id and name from their token (database per service, no shared tables)."""
from django.db import models


class Case(models.Model):
    """A playable case. Its tables and rules come from case-data/<id>.json."""

    case_id = models.CharField(max_length=40, primary_key=True)
    number = models.CharField(max_length=20)
    title_en = models.CharField(max_length=120)
    title_fr = models.CharField(max_length=120)
    level = models.PositiveSmallIntegerField(default=0)
    published = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["level"]


class Progress(models.Model):
    """One player's state in one case."""

    user_id = models.BigIntegerField()
    username = models.CharField(max_length=150)
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name="progress")
    discovered = models.JSONField(default=list)
    queries_run = models.PositiveIntegerField(default=0)
    attempts = models.PositiveIntegerField(default=0)
    solved = models.BooleanField(default=False)
    best_stars = models.PositiveSmallIntegerField(default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("user_id", "case")]
        ordering = ["-updated_at"]


class Attempt(models.Model):
    """Every answer a player sends, graded."""

    user_id = models.BigIntegerField()
    username = models.CharField(max_length=150)
    case = models.ForeignKey(Case, on_delete=models.CASCADE, related_name="attempts")
    suspect_id = models.IntegerField()
    window_id = models.CharField(max_length=20)
    evidence = models.JSONField(default=list)
    verdict = models.CharField(max_length=20)
    stars = models.PositiveSmallIntegerField(null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
