from django.contrib import admin
from .models import Question

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ["title", "author", "status", "question_type", "created_at"]
    list_filter = ["status", "question_type", "tags", "specialty"]
    search_fields = ["title", "content"]
    filter_horizontal = ["tags"]
