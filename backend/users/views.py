from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from .models import Specialty, Follow, TagFollow
from .serializers import (
    UserSerializer, UserRegistrationSerializer, SpecialtySerializer,
    FollowSerializer, TagFollowSerializer,
)
from tags.models import Tag

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]


class CurrentUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        data = request.data.copy()
        specialty_ids = data.pop('specialties', None)
        serializer = UserSerializer(request.user, data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        if specialty_ids is not None:
            request.user.specialties.set(specialty_ids)
            request.user.refresh_from_db()
            serializer = UserSerializer(request.user)
        return Response(serializer.data)


class UserProfileView(generics.RetrieveAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    lookup_field = "username"
    permission_classes = [permissions.AllowAny]


class SpecialtyListView(generics.ListAPIView):
    queryset = Specialty.objects.all()
    serializer_class = SpecialtySerializer
    permission_classes = [permissions.AllowAny]


class FollowToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        target = get_object_or_404(User, username=username)
        if target == request.user:
            return Response({"error": "Vous ne pouvez pas vous suivre vous-même."}, status=status.HTTP_400_BAD_REQUEST)
        follow, created = Follow.objects.get_or_create(follower=request.user, following=target)
        if not created:
            follow.delete()
            return Response({"status": "unfollowed"})
        return Response({"status": "followed"})


class TagFollowToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, tag_id):
        tag = get_object_or_404(Tag, pk=tag_id)
        follow, created = TagFollow.objects.get_or_create(user=request.user, tag=tag)
        if not created:
            follow.delete()
            return Response({"status": "unfollowed"})
        return Response({"status": "followed"})


class IsFollowingView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, username):
        target = get_object_or_404(User, username=username)
        is_following = Follow.objects.filter(follower=request.user, following=target).exists()
        return Response({"is_following": is_following})
