from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):
    reporter_username = serializers.CharField(source="reporter.username", read_only=True)
    handled_by_username = serializers.CharField(source="handled_by.username", read_only=True, allow_null=True)

    class Meta:
        model = Report
        fields = [
            "id", "reporter", "reporter_username", "content_type", "object_id",
            "reason", "description", "status", "handled_by", "handled_by_username",
            "created_at", "resolved_at",
        ]
        read_only_fields = ["reporter", "handled_by"]
