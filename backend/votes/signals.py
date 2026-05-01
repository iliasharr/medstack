from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from .models import QuestionVote, AnswerVote
from notifications.models import Notification


@receiver(post_save, sender=QuestionVote)
def notify_question_vote(sender, instance, created, **kwargs):
    if created and instance.user != instance.question.author:
        verb = "a upvoté" if instance.value == 1 else "a downvoté"
        Notification.objects.create(
            recipient=instance.question.author,
            actor=instance.user,
            verb=f"{instance.user.username} {verb} votre question : {instance.question.title[:50]}",
            target_url=f"/questions/{instance.question.id}/",
        )


@receiver(post_save, sender=AnswerVote)
def notify_answer_vote(sender, instance, created, **kwargs):
    if created and instance.user != instance.answer.author:
        verb = "a upvoté" if instance.value == 1 else "a downvoté"
        Notification.objects.create(
            recipient=instance.answer.author,
            actor=instance.user,
            verb=f"{instance.user.username} {verb} votre réponse",
            target_url=f"/questions/{instance.answer.question.id}/",
        )
