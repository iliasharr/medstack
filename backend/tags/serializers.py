from rest_framework import serializers
from .models import Tag


class TagSerializer(serializers.ModelSerializer):
    question_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Tag
        fields = ["id", "name", "description", "category", "question_count"]
