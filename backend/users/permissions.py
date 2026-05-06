from rest_framework import permissions


class ReputationPermission(permissions.BasePermission):
    """
    Permission based on reputation score thresholds.
    """
    def __init__(self, min_reputation=0):
        self.min_reputation = min_reputation

    def __call__(self):
        return self

    def has_permission(self, request, view):
        return (
            request.user and request.user.is_authenticated
            and request.user.reputation_score >= self.min_reputation
        )


class CanEditTags(permissions.BasePermission):
    """Allow editing tags only if reputation >= 50 or moderator."""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.reputation_score >= 50 or request.user.role == "moderator"


class CanVoteToClose(permissions.BasePermission):
    """Allow voting to close questions if reputation >= 200 or moderator."""
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.reputation_score >= 200 or request.user.role == "moderator"


class IsModerator(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == "moderator"
