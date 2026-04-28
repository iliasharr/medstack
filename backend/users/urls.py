from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView, TokenObtainPairView
from .views import RegisterView, CurrentUserView, UserProfileView, SpecialtyListView

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("me/", CurrentUserView.as_view(), name="current_user"),
    path("profile/<str:username>/", UserProfileView.as_view(), name="user_profile"),
    path("specialties/", SpecialtyListView.as_view(), name="specialty-list"),
]
