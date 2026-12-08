from rest_framework import serializers

from .models import Attempt, Case, Progress


class CaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Case
        fields = ["case_id", "number", "title_en", "title_fr", "level", "published", "updated_at"]


class ProgressSerializer(serializers.ModelSerializer):
    case_id = serializers.CharField(source="case.case_id", read_only=True)

    class Meta:
        model = Progress
        fields = ["case_id", "user_id", "username", "discovered", "queries_run", "attempts", "solved", "best_stars", "updated_at"]


class AttemptSerializer(serializers.ModelSerializer):
    case_id = serializers.CharField(source="case.case_id", read_only=True)

    class Meta:
        model = Attempt
        fields = ["id", "case_id", "user_id", "username", "suspect_id", "window_id", "evidence", "verdict", "stars", "created_at"]


class QuerySerializer(serializers.Serializer):
    sql = serializers.CharField(max_length=5000, allow_blank=True, trim_whitespace=False)
    lang = serializers.ChoiceField(choices=["en", "fr"], default="en")


class SubmissionSerializer(serializers.Serializer):
    suspectId = serializers.IntegerField()
    windowId = serializers.CharField(max_length=20)
    evidenceIds = serializers.ListField(child=serializers.CharField(max_length=60), max_length=20)
    explanation = serializers.CharField(allow_blank=True, required=False, max_length=2000)
    usedFullHint = serializers.BooleanField(required=False, default=False)
