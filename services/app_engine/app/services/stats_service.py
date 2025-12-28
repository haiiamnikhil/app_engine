"""Stats service for retrieving user statistics."""
from app.models import Application


class StatsService:
    """Service class for statistics operations."""

    def get_user_stats(self, user_id: int):
        """Get statistics for a user."""
        app_count = Application.query.filter_by(owner_id=user_id).count()

        total_versions = sum(
            app.versions.count()
            for app in Application.query.filter_by(owner_id=user_id).all()
        )

        return {
            'total_apps': app_count,
            'total_versions': total_versions
        }
