"""game-service endpoints.

CRUD:      /api/game/cases/            (read: everyone, write: teachers)
           /api/game/progress/         (mine)   /api/game/progress/all  (teachers)
           /api/game/attempts/         (mine)   /api/game/attempts/all  (teachers)
Business:  POST /api/game/cases/<id>/query       run SQL (via RabbitMQ worker)
           POST /api/game/cases/<id>/derive      clues that follow from found clues
           POST /api/game/cases/<id>/conclusion  grade an answer
           GET  /api/game/leaderboard
"""
from __future__ import annotations

import socket

from django.db.models import Count, Q, Sum
from django.http import JsonResponse
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response

from trace_common.cases import get_case
from trace_common.rules import derive_clues, evaluate_conclusion, query_clue_ids

from . import rpc
from .auth import IsTeacher, TeacherWritesOthersRead
from .models import Attempt, Case, Progress
from .serializers import AttemptSerializer, CaseSerializer, ProgressSerializer, QuerySerializer, SubmissionSerializer


def health(_request):
    return JsonResponse({"status": "ok", "service": "game-service", "instance": socket.gethostname()})


def _progress(user, case: Case) -> Progress:
    p, _ = Progress.objects.get_or_create(user_id=user.id, case=case, defaults={"username": user.username})
    return p


def _merge_client_clues(progress: Progress, case_data: dict, claimed: list[str]) -> set[str]:
    """Clues from reading papers, photos and statements happen in the browser,
    so the player reports them. Clues that only a query can reveal are never
    taken from the player: those the server saw the worker find itself."""
    rules = case_data["rules"]
    known = set(progress.discovered)
    allowed = set(case_data["clues"]) - query_clue_ids(rules) - {r["clueId"] for r in rules["derived"]}
    known |= {c for c in claimed if c in allowed}
    known |= set(derive_clues(known, rules["derived"]))
    return known


class CaseViewSet(viewsets.ModelViewSet):
    serializer_class = CaseSerializer
    permission_classes = [TeacherWritesOthersRead]
    lookup_field = "case_id"
    lookup_value_regex = r"[\w-]+"

    def get_queryset(self):
        qs = Case.objects.all()
        return qs if self.request.user.role == "teacher" else qs.filter(published=True)

    def _case_data(self, case: Case) -> dict:
        data = get_case(case.case_id)
        if not data:
            raise ValueError(f"no case package for {case.case_id}")
        return data

    @action(detail=True, methods=["post"])
    def query(self, request, case_id=None):
        """Run the player's SQL on the case database, through a query worker."""
        case = self.get_object()
        s = QuerySerializer(data=request.data)
        s.is_valid(raise_exception=True)
        try:
            result = rpc.run_query(case.case_id, s.validated_data["lang"], s.validated_data["sql"])
        except rpc.WorkerUnavailable:
            return Response({"ok": False, "kind": "unavailable", "code": "errWorker"}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        progress = _progress(request.user, case)
        progress.queries_run += 1
        if result.get("ok") and result.get("discoveries"):
            progress.discovered = sorted(set(progress.discovered) | set(result["discoveries"]))
        progress.save()
        return Response(result)

    @action(detail=True, methods=["post"])
    def derive(self, request, case_id=None):
        """POST {discovered} -> {clues}: clues that follow from the found ones."""
        case = self.get_object()
        progress = _progress(request.user, case)
        claimed = list(request.data.get("discovered", []))
        known = _merge_client_clues(progress, self._case_data(case), claimed)
        progress.discovered = sorted(known)
        progress.save()
        return Response({"clues": sorted(known - set(claimed))})

    @action(detail=True, methods=["post"])
    def conclusion(self, request, case_id=None):
        """POST {submission, discovered} -> the DA's verdict."""
        case = self.get_object()
        s = SubmissionSerializer(data=request.data.get("submission", {}))
        s.is_valid(raise_exception=True)
        sub = s.validated_data
        data = self._case_data(case)
        progress = _progress(request.user, case)
        known = _merge_client_clues(progress, data, list(request.data.get("discovered", [])))
        result = evaluate_conclusion(data["rules"]["conclusion"], sub, known)

        Attempt.objects.create(
            user_id=request.user.id,
            username=request.user.username,
            case=case,
            suspect_id=sub["suspectId"],
            window_id=sub["windowId"],
            evidence=sub["evidenceIds"],
            verdict=result["verdict"],
            stars=result.get("stars"),
        )
        progress.discovered = sorted(known)
        progress.attempts += 1
        if result["verdict"] == "solved":
            progress.solved = True
            progress.best_stars = max(progress.best_stars, result.get("stars") or 0)
        progress.save()
        return Response(result)


class ProgressViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProgressSerializer

    def get_queryset(self):
        return Progress.objects.select_related("case").filter(user_id=self.request.user.id)

    @action(detail=False, methods=["get"], permission_classes=[IsTeacher])
    def all(self, request):
        qs = Progress.objects.select_related("case").all()
        return Response(ProgressSerializer(qs, many=True).data)


class AttemptViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AttemptSerializer

    def get_queryset(self):
        return Attempt.objects.select_related("case").filter(user_id=self.request.user.id)

    @action(detail=False, methods=["get"], permission_classes=[IsTeacher])
    def all(self, request):
        qs = Attempt.objects.select_related("case").all()[:500]
        return Response(AttemptSerializer(qs, many=True).data)


@api_view(["GET"])
def leaderboard(_request):
    rows = (
        Progress.objects.values("user_id", "username")
        .annotate(stars=Sum("best_stars"), solved=Count("id", filter=Q(solved=True)))
        .order_by("-stars", "-solved", "username")[:50]
    )
    return Response(list(rows))


@api_view(["GET"])
@permission_classes([])
def cases_public(_request):
    """The published cases, for the start screen (no login needed)."""
    return Response(CaseSerializer(Case.objects.filter(published=True), many=True).data)
