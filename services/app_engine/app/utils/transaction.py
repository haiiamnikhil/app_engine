from functools import wraps
from app import db

def transaction(f):
    """
    Decorator to handle database transactions.
    Commits on success, rolls back on exception.
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        try:
            result = f(*args, **kwargs)
            db.session.commit()
            return result
        except Exception:
            db.session.rollback()
            raise
    return decorated_function
