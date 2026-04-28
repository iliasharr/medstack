from django.urls import path
from .views import QuestionVoteView, AnswerVoteView

urlpatterns = [
    path("question/<int:question_id>/", QuestionVoteView.as_view(), name="question-vote"),
    path("answer/<int:answer_id>/", AnswerVoteView.as_view(), name="answer-vote"),
]
