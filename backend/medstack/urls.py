from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from .admin import admin_site

urlpatterns = [
    path("admin/", admin_site.urls),
    path("api/auth/", include("users.urls")),
    path("api/auth/oauth/", include("dj_rest_auth.urls")),
    path("api/auth/oauth/registration/", include("dj_rest_auth.registration.urls")),
    path("accounts/", include("allauth.urls")),
    path("api/questions/", include("questions.urls")),
    path("api/answers/", include("answers.urls")),
    path("api/votes/", include("votes.urls")),
    path("api/tags/", include("tags.urls")),
    path("api/notifications/", include("notifications.urls")),
    path("api/moderation/", include("moderation.urls")),
    path("api/comments/", include("comments.urls")),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
