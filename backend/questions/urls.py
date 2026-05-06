from django.urls import path
from .views import QuestionListView, QuestionDetailView, AcceptAnswerView, CloseQuestionView, FeedView

urlpatterns = [
    path("", QuestionListView.as_view(), name="question-list"),
    path("feed/", FeedView.as_view(), name="feed"),
    path("<int:pk>/", QuestionDetailView.as_view(), name="question-detail"),
    path("<int:pk>/accept/", AcceptAnswerView.as_view(), name="accept-answer"),
    path("<int:pk>/close/", CloseQuestionView.as_view(), name="close-question"),
]
