from django.db import models
from django.conf import settings


class Report(models.Model):
    STATUS_CHOICES = [
        ("pending", "En attente"),
        ("resolved", "Résolu"),
        ("dismissed", "Rejeté"),
    ]

    REASON_CHOICES = [
        ("inappropriate", "Contenu inapproprié"),
        ("dangerous", "Conseil dangereux"),
        ("off_topic", "Hors sujet"),
        ("duplicate", "Dupliqué"),
        ("other", "Autre"),
    ]

    reporter = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="reports_made")
    content_type = models.CharField(max_length=50)  # 'question' or 'answer'
    object_id = models.PositiveIntegerField()
    reason = models.CharField(max_length=50, choices=REASON_CHOICES)
    description = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    handled_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name="reports_handled")
    created_at = models.DateTimeField(auto_now_add=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"Signalement #{self.id} - {self.get_reason_display()}"
