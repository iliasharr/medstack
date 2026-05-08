from django.urls import path
from .views import AnswerListCreateView, AnswerDetailView, UserAnswerListView

urlpatterns = [
    path("question/<int:question_id>/", AnswerListCreateView.as_view(), name="answer-list"),
    path("<int:pk>/", AnswerDetailView.as_view(), name="answer-detail"),
    path("user/<str:username>/", UserAnswerListView.as_view(), name="user-answers"),
]
