from django.urls import path
from .views import AnswerListCreateView, AnswerDetailView

urlpatterns = [
    path("question/<int:question_id>/", AnswerListCreateView.as_view(), name="answer-list"),
    path("<int:pk>/", AnswerDetailView.as_view(), name="answer-detail"),
]
