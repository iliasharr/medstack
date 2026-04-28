from django.urls import path
from .views import QuestionCommentListCreateView, AnswerCommentListCreateView

urlpatterns = [
    path("question/<int:question_id>/", QuestionCommentListCreateView.as_view(), name="question-comments"),
    path("answer/<int:answer_id>/", AnswerCommentListCreateView.as_view(), name="answer-comments"),
]
