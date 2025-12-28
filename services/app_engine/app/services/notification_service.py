"""Notification service for managing user notifications."""
from app import db
from app.models import Notification


class NotificationService:
    """Service class for notification operations."""

    def create_notification(self, user_id: int, notification_type: str,
                           title: str, message: str):
        """Create a new notification."""
        notification = Notification(
            user_id=user_id,
            type=notification_type,
            title=title,
            message=message,
            read=False
        )
        db.session.add(notification)
        db.session.commit()
        return notification

    def get_user_notifications(self, user_id: int, unread_only: bool = False):
        """Get notifications for a user."""
        query = Notification.query.filter_by(user_id=user_id)
        if unread_only:
            query = query.filter_by(read=False)
        notifications = query.order_by(
            Notification.created_at.desc()
        ).all()
        return notifications

    def mark_as_read(self, notification_id: int):
        """Mark a notification as read."""
        notification = Notification.query.get(notification_id)
        if not notification:
            raise ValueError('Notification not found')
        notification.read = True
        db.session.commit()
        return notification

    def delete_notification(self, notification_id: int):
        """Delete a notification."""
        notification = Notification.query.get(notification_id)
        if not notification:
            raise ValueError('Notification not found')
        db.session.delete(notification)
        db.session.commit()
        return True
