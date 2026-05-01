from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import Answer
from notifications.models import Notification


@receiver(post_save, sender=Answer)
def notify_new_answer(sender, instance, created, **kwargs):
    if created and instance.author != instance.question.author:
        Notification.objects.create(
            recipient=instance.question.author,
            actor=instance.author,
            verb=f"{instance.author.username} a répondu à votre question : {instance.question.title[:50]}",
            target_url=f"/questions/{instance.question.id}/",
        )
