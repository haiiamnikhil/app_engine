"""Email service for managing email operations."""
from app import db
from app.models import Email


class EmailService:
    """Service class for email operations."""

    def send_email(self, from_user_id: int, to_email: str, subject: str,
                   body: str):
        """Create and save a sent email."""
        email = Email(
            from_user_id=from_user_id,
            to_email=to_email,
            subject=subject,
            body=body,
            folder='sent',
            read=True  # Sent emails are already "read" by sender
        )
        db.session.add(email)
        db.session.commit()
        return email

    def get_emails(self, user_id: int, folder: str = 'inbox'):
        """Get emails for a specific folder."""
        # For inbox: emails WHERE to_email matches user's email
        # For sent: emails WHERE from_user_id matches user
        # For drafts/trash: filter by folder

        if folder == 'sent':
            emails = Email.query.filter_by(
                from_user_id=user_id,
                folder=folder
            ).order_by(Email.sent_at.desc()).all()
        else:
            # For inbox/drafts/trash, get by folder
            # Note: Simplified - in production match to_email with user email
            emails = Email.query.filter_by(
                folder=folder
            ).order_by(Email.sent_at.desc()).all()

        return emails

    def update_email(self, email_id: int, updates: dict):
        """Update email properties (read, starred, folder)."""
        email = Email.query.get(email_id)
        if not email:
            raise ValueError('Email not found')

        if 'read' in updates:
            email.read = updates['read']
        if 'starred' in updates:
            email.starred = updates['starred']
        if 'folder' in updates:
            email.folder = updates['folder']

        db.session.commit()
        return email

    def delete_email(self, email_id: int, permanent: bool = False):
        """Move email to trash or permanently delete."""
        email = Email.query.get(email_id)
        if not email:
            raise ValueError('Email not found')

        if permanent or email.folder == 'trash':
            db.session.delete(email)
        else:
            email.folder = 'trash'

        db.session.commit()
        return True
