from django.contrib import admin
from django.contrib.admin import AdminSite
from django.template.response import TemplateResponse
from users.models import User, Specialty, Badge
from questions.models import Question
from answers.models import Answer
from tags.models import Tag
from moderation.models import Report
from notifications.models import Notification
from comments.models import Comment

# Import des classes admin existantes
from users.admin import CustomUserAdmin, SpecialtyAdmin, BadgeAdmin
from questions.admin import QuestionAdmin
from answers.admin import AnswerAdmin
from tags.admin import TagAdmin


class MedStackAdminSite(AdminSite):
    site_header = "MedStack Administration"
    site_title = "MedStack Admin"
    index_title = "Tableau de bord"
    index_template = "admin/dashboard.html"

    def index(self, request, extra_context=None):
        extra_context = extra_context or {}
        from django.db.models import Count
        from votes.models import QuestionVote, AnswerVote
        extra_context["stats"] = {
            "users_count": User.objects.count(),
            "doctors_count": User.objects.filter(role="doctor").count(),
            "questions_count": Question.objects.count(),
            "answers_count": Answer.objects.count(),
            "resolved_count": Question.objects.filter(status="resolved").count(),
            "votes_count": QuestionVote.objects.count() + AnswerVote.objects.count(),
            "pending_reports": Report.objects.filter(status="pending").count(),
            "top_users": User.objects.order_by("-reputation_score")[:5],
            "recent_questions": Question.objects.order_by("-created_at")[:5],
        }
        return super().index(request, extra_context)


admin_site = MedStackAdminSite(name="medstackadmin")

# Enregistrement des modèles Django natifs
from django.contrib.auth.models import User as AuthUser, Group
from django.contrib.auth.admin import UserAdmin, GroupAdmin

admin_site.register(AuthUser, UserAdmin)
admin_site.register(Group, GroupAdmin)

# Enregistrement des modèles MedStack
admin_site.register(User, CustomUserAdmin)
admin_site.register(Specialty, SpecialtyAdmin)
admin_site.register(Badge, BadgeAdmin)
admin_site.register(Question, QuestionAdmin)
admin_site.register(Answer, AnswerAdmin)
admin_site.register(Tag, TagAdmin)


@admin.register(Report, site=admin_site)
class ReportAdmin(admin.ModelAdmin):
    list_display = ["id", "reporter", "reason", "status", "created_at"]
    list_filter = ["status", "reason"]
    search_fields = ["description", "reporter__username"]
    actions = ["mark_resolved"]

    def mark_resolved(self, request, queryset):
        queryset.update(status="resolved")
    mark_resolved.short_description = "Marquer comme résolu"


@admin.register(Notification, site=admin_site)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ["recipient", "verb", "read", "created_at"]
    list_filter = ["read"]


@admin.register(Comment, site=admin_site)
class CommentAdmin(admin.ModelAdmin):
    list_display = ["author", "content_preview", "created_at"]
    search_fields = ["content", "author__username"]

    def content_preview(self, obj):
        return obj.content[:60]
    content_preview.short_description = "Contenu"
