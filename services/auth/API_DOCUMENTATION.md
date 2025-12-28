# Auth Service API Documentation

## Overview

The Auth Service handles user authentication and authorization using JWT tokens. Built with Flask and following SOLID principles.

**Base URL:** `http://localhost:5000`

---

## Architecture

### Layers

```
Routes → Controller → Service → Repository → Model → Database
```

### SOLID Principles

- **Single Responsibility**: Each class has one purpose
- **Dependency Inversion**: Uses interfaces (IUserRepository)
- **Open/Closed**: Extensible without modification
- See `solid_principles.md` for details

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <token>
```

---

## API Endpoints

### 1. Register User

**POST** `/auth/register`

Create a new user account.

**Request Body:**

```json
{
  "username": "string (required)",
  "email": "string (required)",
  "password": "string (required)",
  "role": "string (optional: admin|user|developer)"
}
```

**Response (201 Created):**

```json
{
  "message": "User registered successfully"
}
```

**Errors:**

- `400` - Missing required fields, username/email exists

---

### 2. Login

**POST** `/auth/login`

Authenticate and receive JWT token.

**Request Body:**

```json
{
  "username": "string (required)",
  "password": "string (required)"
}
```

**Response (200 OK):**

```json
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "role": "user",
    "bio": null,
    "skills": [],
    "created_at": "2025-12-25T12:00:00",
    "updated_at": "2025-12-25T12:00:00"
  }
}
```

**Errors:**

- `401` - Invalid credentials

---

### 3. Get Current User

**GET** `/auth/user`

Get authenticated user's profile.

**Headers:**

```
Authorization: Bearer <token>
```

**Response (200 OK):**

```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "bio": "Software developer",
  "skills": ["Python", "JavaScript"],
  "created_at": "2025-12-25T12:00:00",
  "updated_at": "2025-12-25T12:00:00"
}
```

**Errors:**

- `401` - Invalid/missing token
- `404` - User not found

---

### 4. Update Profile

**PUT** `/auth/user`

Update authenticated user's profile.

**Headers:**

```
Authorization: Bearer <token>
```

**Request Body:**

```json
{
  "bio": "string (optional)",
  "skills": ["array", "of", "strings"] (optional)
}
```

**Response (200 OK):**

```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "role": "user",
  "bio": "Updated bio",
  "skills": ["Python", "JavaScript", "React"],
  "created_at": "2025-12-25T12:00:00",
  "updated_at": "2025-12-25T13:00:00"
}
```

**Errors:**

- `401` - Invalid/missing token
- `404` - User not found

---

## Database Schema

### Users Table

```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    username VARCHAR(64) UNIQUE NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'user', 'developer') DEFAULT 'user',
    bio TEXT,
    skills JSON,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Setup

### 1. Environment Variables

Copy `.env.example` to `.env`:

```bash
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///auth.db
FLASK_APP=run.py
FLASK_ENV=development
```

### 2. Install Dependencies

```bash
cd services/auth
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
```

### 3. Initialize Database

```bash
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

### 4. Run Server

```bash
python run.py
# Server runs on http://localhost:5000
```

---

## Code Structure

```
auth/
├── app/
│   ├── __init__.py              # Flask app factory
│   ├── config.py                # Configuration
│   ├── routes.py                # Route definitions
│   ├── controllers/
│   │   └── AuthController.py   # HTTP handlers
│   ├── services/
│   │   └── auth_service.py     # Business logic
│   ├── repositories/
│   │   ├── base_repository.py  # Interface
│   │   └── user_repository.py  # DB operations
│   ├── models/
│   │   ├── user.py             # User model
│   │   └── user_role.py        # UserRole enum
│   ├── middleware/
│   │   └── auth_middleware.py  # Token verification
│   └── utils/
│       └── jwt_utils.py        # JWT helpers
├── requirements.txt
├── .env.example
└── run.py                       # Entry point
```

---

## Error Responses

All errors follow a consistent format:

```json
{
  "error": "Error message description"
}
```

**Common HTTP Status Codes:**

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (invalid/missing token)
- `404` - Not Found
- `500` - Internal Server Error

---

## Examples

### cURL Examples

**Register:**

```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "role": "developer"
  }'
```

**Login:**

```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "password": "SecurePass123"
  }'
```

**Get Profile:**

```bash
curl -X GET http://localhost:5000/auth/user \
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc..."
```

**Update Profile:**

```bash
curl -X PUT http://localhost:5000/auth/user \
  -H "Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGc..." \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "Full-stack developer",
    "skills": ["Python", "React", "Docker"]
  }'
```

---

## Testing

### Unit Tests

```python
# Mock repository for testing
class MockUserRepository(IUserRepository):
    def __init__(self):
        self.users = []

    def get_by_username(self, username):
        return next((u for u in self.users if u.username == username), None)

# Test service
mock_repo = MockUserRepository()
auth_service = AuthService(mock_repo)
```

---

## Security

- Passwords hashed with `werkzeug.security`
- JWT tokens with configurable expiration (24h default)
- CORS enabled for cross-origin requests
- Environment-based secret keys

---

## Dependencies

- Flask 2.3.0
- Flask-SQLAlchemy 3.0.5
- Flask-Migrate 4.0.4
- Flask-CORS 4.0.0
- PyJWT 2.8.0
- Werkzeug 2.3.0
