from rest_framework import generics, permissions
from django.shortcuts import get_object_or_404
from .models import Comment
from questions.models import Question
from answers.models import Answer
from .serializers import CommentSerializer, CommentCreateSerializer


class QuestionCommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        question_id = self.kwargs.get("question_id")
        return Comment.objects.filter(question_id=question_id, parent__isnull=True)

    def perform_create(self, serializer):
        question = get_object_or_404(Question, pk=self.kwargs["question_id"])
        serializer.save(author=self.request.user, question=question)


class AnswerCommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        answer_id = self.kwargs.get("answer_id")
        return Comment.objects.filter(answer_id=answer_id, parent__isnull=True)

    def perform_create(self, serializer):
        answer = get_object_or_404(Answer, pk=self.kwargs["answer_id"])
        serializer.save(author=self.request.user, answer=answer)
