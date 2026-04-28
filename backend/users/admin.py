from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Specialty, Badge


@admin.register(Specialty)
class SpecialtyAdmin(admin.ModelAdmin):
    list_display = ["name"]
    search_fields = ["name"]


class BadgeInline(admin.TabularInline):
    model = Badge
    extra = 0
    readonly_fields = ["awarded_at"]


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ["username", "email", "role", "reputation_score", "is_verified", "created_at"]
    list_filter = ["role", "is_verified", "specialties"]
    search_fields = ["username", "email", "inpe_number"]
    fieldsets = UserAdmin.fieldsets + (
        ("MedStack", {"fields": ("role", "bio", "reputation_score", "is_verified", "inpe_number", "diploma", "specialties", "avatar")}),
    )
    inlines = [BadgeInline]


@admin.register(Badge)
class BadgeAdmin(admin.ModelAdmin):
    list_display = ["user", "name", "awarded_at"]
    list_filter = ["name"]
