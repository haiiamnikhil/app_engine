"""JWT utilities for token generation and validation."""
from datetime import datetime, timedelta
from typing import Optional, Dict
import os

from jose import JWTError, jwt
from dotenv import load_dotenv

load_dotenv()

# Configuration
SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-auth-service")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24


def generate_token(user_id: int, role: str, expires_in: int = ACCESS_TOKEN_EXPIRE_HOURS) -> str:
    """
    Generate a JWT token for a user.

    Args:
        user_id: User's ID
        role: User's role
        expires_in: Token expiration time in hours (default: 24)

    Returns:
        JWT token string
    """
    payload = {
        'user_id': user_id.hex,
        'role': role,
        'exp': datetime.now() + timedelta(hours=expires_in),
        'iat': datetime.now()
    }
    token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
    return token


def decode_token(token: str) -> Optional[Dict]:
    """
    Decode and validate a JWT token.

    Args:
        token: JWT token string (may include 'Bearer ' prefix)

    Returns:
        Decoded payload dict if valid, None if invalid
    """
    try:
        # Remove 'Bearer ' prefix if present
        if token and token.startswith('Bearer '):
            token = token.split(' ')[1]

        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None
