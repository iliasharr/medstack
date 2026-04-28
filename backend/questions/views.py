from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import Question
from .serializers import QuestionListSerializer, QuestionDetailSerializer, QuestionCreateSerializer


class QuestionListView(generics.ListCreateAPIView):
    queryset = Question.objects.all()
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_serializer_class(self):
        if self.request.method == "POST":
            return QuestionCreateSerializer
        return QuestionListSerializer

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def get_queryset(self):
        queryset = Question.objects.all()
        status_filter = self.request.query_params.get("status")
        q_type = self.request.query_params.get("type")
        specialty = self.request.query_params.get("specialty")
        tag = self.request.query_params.get("tag")
        search = self.request.query_params.get("search")

        if status_filter:
            queryset = queryset.filter(status=status_filter)
        if q_type:
            queryset = queryset.filter(question_type=q_type)
        if specialty:
            queryset = queryset.filter(specialty__name__icontains=specialty)
        if tag:
            queryset = queryset.filter(tags__name__icontains=tag)
        if search:
            queryset = queryset.filter(Q(title__icontains=search) | Q(content__icontains=search))
        return queryset


class QuestionDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Question.objects.all()
    serializer_class = QuestionDetailSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    lookup_field = "pk"

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.views_count += 1
        instance.save(update_fields=["views_count"])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)


class AcceptAnswerView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        question = get_object_or_404(Question, pk=pk, author=request.user)
        answer_id = request.data.get("answer_id")
        if not answer_id:
            return Response({"error": "answer_id requis"}, status=status.HTTP_400_BAD_REQUEST)
        from answers.models import Answer
        answer = get_object_or_404(Answer, pk=answer_id, question=question)
        question.accepted_answer = answer
        question.status = "resolved"
        question.save()
        answer.author.update_reputation(10)
        return Response({"status": "Réponse acceptée"})
