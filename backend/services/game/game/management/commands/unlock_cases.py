"""Open every level for one player (for tests and for the demo), by marking the
cases before --upto as solved.

    python manage.py unlock_cases --user-id 7 --username demo --upto level-6
"""
from django.core.management.base import BaseCommand

from game.models import Case, Progress


class Command(BaseCommand):
    help = "Mark the cases before --upto as solved for one player."

    def add_arguments(self, parser):
        parser.add_argument("--user-id", type=int, required=True)
        parser.add_argument("--username", required=True)
        parser.add_argument("--upto", default=None, help="case id; default: every case")

    def handle(self, *args, user_id, username, upto, **_):
        cases = Case.objects.all()
        if upto:
            cases = cases.filter(level__lt=Case.objects.get(case_id=upto).level)
        for case in cases:
            p, _ = Progress.objects.get_or_create(user_id=user_id, case=case, defaults={"username": username})
            p.solved = True
            p.save()
        self.stdout.write(f"{username}: {cases.count()} case(s) open before {upto or 'the end'}")
