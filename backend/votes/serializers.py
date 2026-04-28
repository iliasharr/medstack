from rest_framework import serializers
from .models import QuestionVote, AnswerVote


class QuestionVoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuestionVote
        fields = ["id", "question", "value", "created_at"]
        read_only_fields = ["user"]


class AnswerVoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = AnswerVote
        fields = ["id", "answer", "value", "created_at"]
        read_only_fields = ["user"]
