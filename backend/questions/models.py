from django.db import models
from django.conf import settings


class Question(models.Model):
    STATUS_CHOICES = [
        ("open", "Ouvert"),
        ("resolved", "Résolu"),
        ("closed", "Clôturé"),
    ]

    TYPE_CHOICES = [
        ("clinical_case", "Cas clinique"),
        ("theoretical", "Théorique"),
    ]

    title = models.CharField(max_length=255)
    content = models.TextField()
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="questions")
    tags = models.ManyToManyField("tags.Tag", blank=True, related_name="questions")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="open")
    question_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default="theoretical")
    specialty = models.ForeignKey("users.Specialty", on_delete=models.SET_NULL, null=True, blank=True, related_name="questions")
    image = models.ImageField(upload_to="questions/", blank=True, null=True)
    accepted_answer = models.OneToOneField("answers.Answer", on_delete=models.SET_NULL, null=True, blank=True, related_name="accepted_for")
    views_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title

    @property
    def score(self):
        return self.votes.aggregate(total=models.Sum("value"))["total"] or 0

    @property
    def answer_count(self):
        return self.answers.count()
