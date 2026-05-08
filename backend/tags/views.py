from rest_framework import generics, permissions
from django.db.models import Count
from .models import Tag
from .serializers import TagSerializer
from users.permissions import CanEditTags


class TagListView(generics.ListCreateAPIView):
    serializer_class = TagSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        return Tag.objects.annotate(question_count=Count("question")).order_by("-question_count", "name")

    def get_permissions(self):
        if self.request.method == "POST":
            return [CanEditTags()]
        return super().get_permissions()


class TagDetailView(generics.RetrieveAPIView):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer
