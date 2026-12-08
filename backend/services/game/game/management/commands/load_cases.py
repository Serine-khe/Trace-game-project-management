import re

from django.core.management.base import BaseCommand

from game.models import Case
from trace_common.cases import all_cases


class Command(BaseCommand):
    help = "Create or update the Case rows from case-data/*.json (keeps the published flag)."

    def handle(self, *args, **options):
        for case_id, data in all_cases().items():
            level = int(m.group(1)) if (m := re.search(r"(\d+)$", case_id)) else 0
            _, created = Case.objects.update_or_create(
                case_id=case_id,
                defaults={"number": data["number"], "title_en": data["title"]["en"], "title_fr": data["title"]["fr"], "level": level},
            )
            self.stdout.write(f"{'added' if created else 'updated'} {case_id}")
