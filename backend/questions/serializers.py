from rest_framework import serializers
from .models import Question
from tags.serializers import TagSerializer
from users.serializers import UserSerializer


class QuestionListSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    score = serializers.ReadOnlyField()
    answer_count = serializers.ReadOnlyField()

    class Meta:
        model = Question
        fields = [
            "id", "title", "content", "author", "tags", "status",
            "question_type", "specialty", "score", "answer_count",
            "views_count", "created_at", "updated_at", "image",
        ]


class QuestionDetailSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    score = serializers.ReadOnlyField()
    answer_count = serializers.ReadOnlyField()

    class Meta:
        model = Question
        fields = [
            "id", "title", "content", "author", "tags", "status",
            "question_type", "specialty", "accepted_answer", "score",
            "answer_count", "views_count", "created_at", "updated_at", "image",
        ]
        read_only_fields = ["author", "accepted_answer"]


class QuestionCreateSerializer(serializers.ModelSerializer):
    tag_ids = serializers.ListField(child=serializers.IntegerField(), write_only=True, required=False)

    class Meta:
        model = Question
        fields = ["title", "content", "question_type", "specialty", "tag_ids", "image"]

    def create(self, validated_data):
        tag_ids = validated_data.pop("tag_ids", [])
        question = Question.objects.create(**validated_data)
        if tag_ids:
            question.tags.set(tag_ids)
        return question
