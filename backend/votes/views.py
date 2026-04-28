from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from django.db.models import Q
from .models import QuestionVote, AnswerVote
from questions.models import Question
from answers.models import Answer


class QuestionVoteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, question_id):
        question = get_object_or_404(Question, pk=question_id)
        value = request.data.get("value")
        if value not in [1, -1]:
            return Response({"error": "value must be 1 or -1"}, status=status.HTTP_400_BAD_REQUEST)

        vote, created = QuestionVote.objects.get_or_create(user=request.user, question=question, defaults={"value": value})
        if not created:
            if vote.value == value:
                vote.delete()
                return Response({"status": "vote_removed"})
            vote.value = value
            vote.save()

        # Update reputation
        delta = 5 if value == 1 else -2
        question.author.update_reputation(delta)
        return Response({"status": "voted", "value": value})


class AnswerVoteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, answer_id):
        answer = get_object_or_404(Answer, pk=answer_id)
        value = request.data.get("value")
        if value not in [1, -1]:
            return Response({"error": "value must be 1 or -1"}, status=status.HTTP_400_BAD_REQUEST)

        vote, created = AnswerVote.objects.get_or_create(user=request.user, answer=answer, defaults={"value": value})
        if not created:
            if vote.value == value:
                vote.delete()
                return Response({"status": "vote_removed"})
            vote.value = value
            vote.save()

        delta = 5 if value == 1 else -2
        answer.author.update_reputation(delta)
        return Response({"status": "voted", "value": value})
