from django.urls import path
from .views import ReportListCreateView, ReportDetailView, AIModerationCheckView

urlpatterns = [
    path("", ReportListCreateView.as_view(), name="report-list"),
    path("<int:pk>/", ReportDetailView.as_view(), name="report-detail"),
    path("ai-check/", AIModerationCheckView.as_view(), name="ai-moderation-check"),
]
