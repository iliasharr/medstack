from django.contrib.auth.models import AbstractUser
from django.db import models


class Specialty(models.Model):
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)

    class Meta:
        verbose_name_plural = "Specialties"
        ordering = ["name"]

    def __str__(self):
        return self.name


class User(AbstractUser):
    ROLE_CHOICES = [
        ("patient", "Patient"),
        ("student", "Étudiant en médecine"),
        ("doctor", "Médecin / Professionnel de santé"),
        ("moderator", "Modérateur"),
    ]

    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default="patient")
    bio = models.TextField(blank=True)
    reputation_score = models.IntegerField(default=0)
    is_verified = models.BooleanField(default=False)
    inpe_number = models.CharField(max_length=50, blank=True, null=True)
    diploma = models.CharField(max_length=255, blank=True, null=True)
    specialties = models.ManyToManyField(Specialty, blank=True, related_name="users")
    avatar = models.ImageField(upload_to="avatars/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"

    def update_reputation(self, delta: int):
        self.reputation_score += delta
        self.save(update_fields=["reputation_score"])
        self.check_badges()

    def check_badges(self):
        from .badges import BADGE_THRESHOLDS
        for badge_name, threshold in BADGE_THRESHOLDS.items():
            if self.reputation_score >= threshold:
                Badge.objects.get_or_create(user=self, name=badge_name)


class Badge(models.Model):
    BADGE_TYPES = [
        ("beginner", "Débutant"),
        ("expert", "Expert"),
        ("community_moderator", "Modérateur communautaire"),
        ("medical_reference", "Référence Médicale"),
    ]
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="badges")
    name = models.CharField(max_length=50, choices=BADGE_TYPES)
    awarded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [["user", "name"]]


class Follow(models.Model):
    follower = models.ForeignKey(User, on_delete=models.CASCADE, related_name="following")
    following = models.ForeignKey(User, on_delete=models.CASCADE, related_name="followers")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [["follower", "following"]]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.follower.username} suit {self.following.username}"


class TagFollow(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="followed_tags")
    tag = models.ForeignKey("tags.Tag", on_delete=models.CASCADE, related_name="followers")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [["user", "tag"]]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.user.username} suit #{self.tag.name}"
