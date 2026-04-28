from django.urls import path
from .views import QuestionListView, QuestionDetailView, AcceptAnswerView

urlpatterns = [
    path("", QuestionListView.as_view(), name="question-list"),
    path("<int:pk>/", QuestionDetailView.as_view(), name="question-detail"),
    path("<int:pk>/accept/", AcceptAnswerView.as_view(), name="accept-answer"),
]
