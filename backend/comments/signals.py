from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import Comment
from notifications.models import Notification
from notifications.utils import notify_mentions


@receiver(post_save, sender=Comment)
def notify_new_comment(sender, instance, created, **kwargs):
    if not created:
        return

    target_url = ""
    context_verb = ""
    recipient = None

    if instance.question:
        target_url = f"/questions/{instance.question.id}/"
        context_verb = f"un commentaire sur la question : {instance.question.title[:50]}"
        if instance.question.author != instance.author:
            recipient = instance.question.author
    elif instance.answer:
        target_url = f"/questions/{instance.answer.question.id}/"
        context_verb = f"un commentaire sur une réponse à : {instance.answer.question.title[:50]}"
        if instance.answer.author != instance.author:
            recipient = instance.answer.author

    if recipient:
        Notification.objects.create(
            recipient=recipient,
            actor=instance.author,
            verb=f"{instance.author.username} a commenté {context_verb}",
            target_url=target_url,
        )

    # Notify mentions
    notify_mentions(instance.content, instance.author, target_url, context_verb)
