"""Documentation service for managing application documentation."""
import zipfile


class DocumentationService:
    """Service class for documentation operations."""

    @staticmethod
    def get_documentation(app_id):
        """Extract and return README.md from the latest version."""
        from app.models import Application, Version

        app = Application.query.get(app_id)
        if not app:
            raise ValueError('Application not found')

        version = (Version.query.filter_by(application_id=app_id)
                   .order_by(Version.created_at.desc()).first())
        if not version:
            return 'No versions uploaded yet.'

        try:
            with zipfile.ZipFile(version.file_path, 'r') as zip_ref:
                for file_name in zip_ref.namelist():
                    if file_name.lower().endswith('readme.md'):
                        with zip_ref.open(file_name) as readme:
                            return readme.read().decode('utf-8')
        except Exception as e:
            raise ValueError(str(e)) from e

    @staticmethod
    def update_documentation(app_id, documentation):
        """Update application documentation."""
        from app.models import Application
        from app import db

        app = Application.query.get(app_id)
        if not app:
            raise ValueError('Application not found')
        app.documentation = documentation
        db.session.commit()

    @staticmethod
    def get_inline_docs(app_id):
        """Get inline application documentation."""
        from app.models import Application

        app = Application.query.get(app_id)
        if not app:
            raise ValueError('Application not found')
        return app.documentation or ''
