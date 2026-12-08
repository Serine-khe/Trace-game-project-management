import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    initial = True
    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Case",
            fields=[
                ("case_id", models.CharField(max_length=40, primary_key=True, serialize=False)),
                ("number", models.CharField(max_length=20)),
                ("title_en", models.CharField(max_length=120)),
                ("title_fr", models.CharField(max_length=120)),
                ("level", models.PositiveSmallIntegerField(default=0)),
                ("published", models.BooleanField(default=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
            options={"ordering": ["level"]},
        ),
        migrations.CreateModel(
            name="Progress",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("user_id", models.BigIntegerField()),
                ("username", models.CharField(max_length=150)),
                ("discovered", models.JSONField(default=list)),
                ("queries_run", models.PositiveIntegerField(default=0)),
                ("attempts", models.PositiveIntegerField(default=0)),
                ("solved", models.BooleanField(default=False)),
                ("best_stars", models.PositiveSmallIntegerField(default=0)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("case", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="progress", to="game.case")),
            ],
            options={"ordering": ["-updated_at"], "unique_together": {("user_id", "case")}},
        ),
        migrations.CreateModel(
            name="Attempt",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("user_id", models.BigIntegerField()),
                ("username", models.CharField(max_length=150)),
                ("suspect_id", models.IntegerField()),
                ("window_id", models.CharField(max_length=20)),
                ("evidence", models.JSONField(default=list)),
                ("verdict", models.CharField(max_length=20)),
                ("stars", models.PositiveSmallIntegerField(null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("case", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="attempts", to="game.case")),
            ],
            options={"ordering": ["-created_at"]},
        ),
    ]
