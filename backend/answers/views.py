from rest_framework import generics, permissions
from django.shortcuts import get_object_or_404
from django.contrib.auth import get_user_model
from .models import Answer
from questions.models import Question
from .serializers import AnswerSerializer
from notifications.utils import notify_mentions

User = get_user_model()


class AnswerListCreateView(generics.ListCreateAPIView):
    serializer_class = AnswerSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        question_id = self.kwargs.get("question_id")
        return Answer.objects.filter(question_id=question_id)

    def perform_create(self, serializer):
        question = get_object_or_404(Question, pk=self.kwargs["question_id"])
        answer = serializer.save(author=self.request.user, question=question)
        notify_mentions(
            answer.content,
            self.request.user,
            f"/questions/{question.id}/",
            "une réponse"
        )


class AnswerDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Answer.objects.all()
    serializer_class = AnswerSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = "pk"


class UserAnswerListView(generics.ListAPIView):
    serializer_class = AnswerSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        username = self.kwargs.get("username")
        user = get_object_or_404(User, username=username)
        return Answer.objects.filter(author=user).order_by("-created_at")
