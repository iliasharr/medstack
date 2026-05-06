import re
from django.contrib.auth import get_user_model

User = get_user_model()


def extract_mentions(text: str):
    """Extract @username mentions from text."""
    mentions = re.findall(r"@(\w+)", text)
    return list(set(mentions))


def notify_mentions(text: str, actor, target_url: str, context_verb: str):
    """Create notifications for any @mentions in text."""
    from notifications.models import Notification

    usernames = extract_mentions(text)
    if not usernames:
        return

    users = User.objects.filter(username__in=usernames)
    for user in users:
        if user != actor:
            Notification.objects.create(
                recipient=user,
                actor=actor,
                verb=f"{actor.username} vous a mentionné dans {context_verb}",
                target_url=target_url,
            )
