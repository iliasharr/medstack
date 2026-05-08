from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import Specialty, Badge, Follow, TagFollow

User = get_user_model()


class SpecialtySerializer(serializers.ModelSerializer):
    class Meta:
        model = Specialty
        fields = ["id", "name", "description"]


class BadgeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Badge
        fields = ["name", "awarded_at"]


class UserSerializer(serializers.ModelSerializer):
    specialties = SpecialtySerializer(many=True, read_only=True)
    badges = BadgeSerializer(many=True, read_only=True)
    following_count = serializers.IntegerField(source="following.count", read_only=True)
    followers_count = serializers.IntegerField(source="followers.count", read_only=True)

    class Meta:
        model = User
        fields = [
            "id", "username", "email", "first_name", "last_name",
            "role", "bio", "reputation_score", "is_verified", "is_staff",
            "inpe_number", "diploma", "specialties", "badges",
            "avatar", "created_at", "following_count", "followers_count",
        ]
        read_only_fields = ["reputation_score", "is_verified", "is_staff", "badges"]


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = [
            "username", "email", "password", "password_confirm",
            "role", "inpe_number", "diploma", "first_name", "last_name"
        ]

    def validate(self, data):
        if data["password"] != data.pop("password_confirm", None):
            raise serializers.ValidationError("Les mots de passe ne correspondent pas.")
        role = data.get("role")
        if role == "doctor":
            if not data.get("inpe_number"):
                raise serializers.ValidationError("Le numéro INPE est requis pour les médecins.")
        return data

    def create(self, validated_data):
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class FollowSerializer(serializers.ModelSerializer):
    following = UserSerializer(read_only=True)

    class Meta:
        model = Follow
        fields = ["id", "following", "created_at"]


class TagFollowSerializer(serializers.ModelSerializer):
    tag = serializers.SerializerMethodField()

    class Meta:
        model = TagFollow
        fields = ["id", "tag", "created_at"]

    def get_tag(self, obj):
        from tags.serializers import TagSerializer
        return TagSerializer(obj.tag).data
