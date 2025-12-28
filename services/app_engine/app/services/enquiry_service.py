"""Enquiry service for managing user enquiries."""
from app import db
from app.models import Enquiry


class EnquiryService:
    """Service class for enquiry operations."""

    def create_enquiry(self, name: str, email: str, subject: str,
                      message: str):
        """Create a new enquiry."""
        enquiry = Enquiry(
            name=name,
            email=email,
            subject=subject,
            message=message,
            status='pending'
        )
        db.session.add(enquiry)
        db.session.commit()
        return enquiry

    def get_enquiries(self, status: str = None):
        """Get all enquiries, optionally filtered by status."""
        if status:
            enquiries = Enquiry.query.filter_by(status=status).order_by(
                Enquiry.created_at.desc()
            ).all()
        else:
            enquiries = Enquiry.query.order_by(
                Enquiry.created_at.desc()
            ).all()
        return enquiries

    def update_enquiry_status(self, enquiry_id: int, status: str):
        """Update enquiry status."""
        enquiry = Enquiry.query.get(enquiry_id)
        if not enquiry:
            raise ValueError('Enquiry not found')
        enquiry.status = status
        db.session.commit()
        return enquiry
