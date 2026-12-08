import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from accounts.models import Account


class Command(BaseCommand):
    help = "Create the teacher account from TEACHER_USERNAME / TEACHER_PASSWORD (once)."

    def handle(self, *args, **options):
        username = os.environ.get("TEACHER_USERNAME")
        password = os.environ.get("TEACHER_PASSWORD")
        if not username or not password:
            self.stdout.write("No TEACHER_USERNAME/TEACHER_PASSWORD: no teacher account created.")
            return
        User = get_user_model()
        user, created = User.objects.get_or_create(username=username)
        if created:
            user.set_password(password)
            user.save()
        Account.objects.update_or_create(user=user, defaults={"role": Account.TEACHER})
        self.stdout.write(f"Teacher account '{username}' {'created' if created else 'ready'}.")
