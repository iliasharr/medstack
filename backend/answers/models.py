from django.db import models
from django.conf import settings


class Answer(models.Model):
    question = models.ForeignKey("questions.Question", on_delete=models.CASCADE, related_name="answers")
    content = models.TextField()
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="answers")
    references = models.TextField(blank=True, help_text="Références bibliographiques")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Réponse à {self.question.title[:50]}"

    @property
    def score(self):
        return self.votes.aggregate(total=models.Sum("value"))["total"] or 0

    @property
    def is_accepted(self):
        return hasattr(self.question, 'accepted_answer') and self.question.accepted_answer == self
