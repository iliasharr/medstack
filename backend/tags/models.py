from django.db import models


class Tag(models.Model):
    CATEGORY_CHOICES = [
        ("cim10", "CIM-10"),
        ("specialty", "Spécialité"),
        ("type", "Type de cas"),
        ("general", "Général"),
    ]

    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default="general")

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return self.name
