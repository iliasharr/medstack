from rest_framework import serializers
from .models import Answer
from users.serializers import UserSerializer


class AnswerSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    score = serializers.ReadOnlyField()
    is_accepted = serializers.ReadOnlyField()

    class Meta:
        model = Answer
        fields = [
            "id", "question", "content", "author", "references",
            "score", "is_accepted", "created_at", "updated_at",
        ]
        read_only_fields = ["author", "question"]
