from rest_framework import serializers
from .models import Report


class ReportSerializer(serializers.ModelSerializer):
    class Meta:
        model = Report
        fields = ["id", "reporter", "content_type", "object_id", "reason", "description", "status", "created_at"]
        read_only_fields = ["reporter", "status", "handled_by"]
