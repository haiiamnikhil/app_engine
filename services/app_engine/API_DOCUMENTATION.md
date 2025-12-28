# App Engine Service API Documentation

## Overview

The App Engine Service manages applications, versions, emails, enquiries, notifications, and settings. Built with Flask following Repository-Service pattern.

**Base URL:** `http://localhost:5001/api`

---

## Architecture

### Layers

```
Routes → Controller → Service → Repository → Model → Database
```

### Pattern

- **Repository Pattern**: Data access abstraction
- **Service Layer**: Business logic separation
- **Controllers**: HTTP request handling

---

## API Endpoints

## Applications

### 1. Get All Applications

**GET** `/applications`

Get all applications (filtered by user if authenticated).

**Query Parameters:**

- `user_id` (optional) - Filter by owner
- `user_email` (optional) - Include shared applications

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "name": "my-app",
    "description": "My awesome application",
    "owner_id": 1,
    "created_at": "2025-12-25T12:00:00",
    "versions_count": 3,
    "is_shared": false
  }
]
```

---

### 2. Create Application

**POST** `/applications`

Create a new application.

**Request Body:**

```json
{
  "name": "string (required, unique)",
  "description": "string (optional)",
  "owner_id": 1 (required)
}
```

**Response (201 Created):**

```json
{
  "id": 1,
  "name": "my-app",
  "description": "My awesome application",
  "owner_id": 1,
  "created_at": "2025-12-25T12:00:00"
}
```

---

### 3. Share Application

**POST** `/applications/<app_id>/share`

Share application with another user by email.

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response (200 OK):**

```json
{
  "message": "Application shared successfully"
}
```

---

### 4. Delete Application

**DELETE** `/applications/<app_id>`

Delete an application and all its versions.

**Response (204 No Content)**

---

## Versions

### 5. Upload Version

**POST** `/applications/<app_id>/upload`

Upload a new version (ZIP file).

**Content-Type:** `multipart/form-data`

**Form Data:**

- `file` - ZIP file (required)
- `version_number` - Version string (required)

**Response (201 Created):**

```json
{
  "message": "Version uploaded successfully",
  "version": {
    "id": 1,
    "version_number": "1.0.0",
    "application_id": 1,
    "created_at": "2025-12-25T12:00:00"
  },
  "has_documentation": true
}
```

**File Restrictions:**

- Allowed: `.py, .js, .ts, .tsx, .jsx, .html, .css, .json, .md, .txt, .yml, .yaml, .dockerfile, .sh, .bat`
- Blocked: Binary files, executables, images, videos, etc.

---

### 6. Get Application Versions

**GET** `/applications/<app_id>/versions`

Get all versions for an application.

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "version_number": "1.0.0",
    "application_id": 1,
    "created_at": "2025-12-25T12:00:00"
  }
]
```

---

### 7. Delete Version

**DELETE** `/applications/<app_id>/versions/<version_id>`

Delete a specific version.

**Response (204 No Content)**

---

### 8. Download Version

**GET** `/applications/<app_id>/versions/<version_id>/download`

Download version ZIP file.

**Response:** ZIP file download

---

### 9. List Version Files

**GET** `/applications/<app_id>/versions/<version_id>/files`

List all files in a version.

**Response (200 OK):**

```json
{
  "files": ["src/main.py", "src/utils.py", "README.md", "requirements.txt"]
}
```

---

### 10. Get File Content

**GET** `/applications/<app_id>/versions/<version_id>/files/<file_path>`

Get content of a specific file.

**Response (200 OK):**

```json
{
  "content": "file content here...",
  "path": "src/main.py"
}
```

---

## Documentation

### 11. Get Version Documentation

**GET** `/applications/<app_id>/versions/<version_number>/docs`

Extract README.md from a specific version.

**Response (200 OK):**

```json
{
  "documentation": "# My App\n\nThis is the README content..."
}
```

---

### 12. Get Application Documentation

**GET** `/applications/<app_id>/documentation`

Get inline documentation for an application.

**Response (200 OK):**

```json
{
  "documentation": "Application documentation..."
}
```

---

### 13. Update Documentation

**PUT** `/applications/<app_id>/documentation`

Update inline documentation.

**Request Body:**

```json
{
  "documentation": "Updated documentation text"
}
```

**Response (200 OK):**

```json
{
  "message": "Documentation updated"
}
```

---

## Emails

### 14. Get Emails

**GET** `/emails`

Get emails for a user.

**Query Parameters:**

- `user_id` (required)
- `folder` (optional: inbox|sent|drafts|trash, default: inbox)

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "from_user_id": 2,
    "to_email": "user@example.com",
    "subject": "Hello",
    "body": "Email content...",
    "folder": "inbox",
    "read": false,
    "starred": false,
    "sent_at": "2025-12-25T12:00:00"
  }
]
```

---

### 15. Send Email

**POST** `/emails`

Send an email.

**Request Body:**

```json
{
  "from_user_id": 1,
  "to_email": "recipient@example.com",
  "subject": "Email subject",
  "body": "Email body text"
}
```

**Response (201 Created):**

```json
{
  "message": "Email sent",
  "email": {
    /* email object */
  }
}
```

---

### 16. Update Email

**PUT** `/emails/<email_id>`

Update email properties (mark read, star, move to folder).

**Request Body:**

```json
{
  "read": true,
  "starred": false,
  "folder": "trash"
}
```

**Response (200 OK):**

```json
{
  "message": "Email updated"
}
```

---

### 17. Delete Email

**DELETE** `/emails/<email_id>`

Delete or move email to trash.

**Query Parameters:**

- `permanent` (optional: true|false)

**Response (204 No Content)**

---

## Enquiries

### 18. Get Enquiries

**GET** `/enquiries`

Get all enquiries.

**Query Parameters:**

- `status` (optional: pending|replied)

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "subject": "Question",
    "message": "I have a question...",
    "status": "pending",
    "created_at": "2025-12-25T12:00:00"
  }
]
```

---

### 19. Create Enquiry

**POST** `/enquiries`

Submit a new enquiry.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "subject": "Question",
  "message": "I have a question..."
}
```

**Response (201 Created):**

```json
{
  "message": "Enquiry submitted",
  "enquiry": {
    /* enquiry object */
  }
}
```

---

### 20. Update Enquiry Status

**PUT** `/enquiries/<enquiry_id>`

Update enquiry status.

**Request Body:**

```json
{
  "status": "replied"
}
```

**Response (200 OK):**

```json
{
  "message": "Enquiry updated"
}
```

---

## Notifications

### 21. Get Notifications

**GET** `/notifications`

Get user notifications.

**Query Parameters:**

- `user_id` (required)
- `unread_only` (optional: true|false)

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "user_id": 1,
    "type": "success",
    "title": "Version Uploaded",
    "message": "Version 1.0.0 uploaded successfully",
    "read": false,
    "created_at": "2025-12-25T12:00:00"
  }
]
```

---

### 22. Create Notification

**POST** `/notifications`

Create a new notification.

**Request Body:**

```json
{
  "user_id": 1,
  "type": "info",
  "title": "Notification title",
  "message": "Notification message"
}
```

**Response (201 Created):**

```json
{
  "message": "Notification created",
  "notification": {
    /* notification object */
  }
}
```

---

### 23. Mark as Read

**PUT** `/notifications/<notification_id>`

Mark notification as read.

**Response (200 OK):**

```json
{
  "message": "Notification marked as read"
}
```

---

### 24. Mark All Read

**POST** `/notifications/mark-all-read`

Mark all notifications as read for a user.

**Request Body:**

```json
{
  "user_id": 1
}
```

**Response (200 OK):**

```json
{
  "message": "All notifications marked as read"
}
```

---

### 25. Delete Notification

**DELETE** `/notifications/<notification_id>`

Delete a notification.

**Response (204 No Content)**

---

## Settings

### 26. Get API Keys

**GET** `/api-keys`

Get all API keys for a user.

**Query Parameters:**

- `user_id` (required)

**Response (200 OK):**

```json
[
  {
    "id": 1,
    "key": "ak_test_12...89ab",
    "name": "Production Key",
    "type": "production",
    "created_at": "2025-12-25T12:00:00",
    "last_used_at": null,
    "is_active": true
  }
]
```

---

### 27. Create API Key

**POST** `/api-keys`

Generate a new API key.

**Request Body:**

```json
{
  "name": "My API Key",
  "type": "test",
  "owner_id": 1
}
```

**Response (201 Created):**

```json
{
  "message": "API key created",
  "api_key": {
    /* API key object with full key */
  }
}
```

---

### 28. Delete API Key

**DELETE** `/api-keys/<key_id>`

Delete an API key.

**Response (204 No Content)**

---

### 29. Get Notification Preferences

**GET** `/notifications/preferences`

Get notification preferences for a user.

**Query Parameters:**

- `user_id` (required)

**Response (200 OK):**

```json
{
  "email_new_version": true,
  "email_app_share": true,
  "browser_deployment": true
}
```

---

### 30. Update Notification Preferences

**PUT** `/notifications/preferences`

Update notification preferences.

**Request Body:**

```json
{
  "user_id": 1,
  "email_new_version": false,
  "email_app_share": true,
  "browser_deployment": false
}
```

**Response (200 OK):**

```json
{
  "message": "Preferences updated"
}
```

---

## Stats

### 31. Get User Stats

**GET** `/stats/user/<user_id>`

Get statistics for a user.

**Response (200 OK):**

```json
{
  "total_applications": 5,
  "total_versions": 12,
  "latest_version_date": "2025-12-25T12:00:00"
}
```

---

## Database Schema

### Applications

```sql
CREATE TABLE application (
    id INTEGER PRIMARY KEY,
    name VARCHAR(64) UNIQUE NOT NULL,
    description VARCHAR(256),
    documentation TEXT,
    owner_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Versions

```sql
CREATE TABLE version (
    id INTEGER PRIMARY KEY,
    version_number VARCHAR(32) NOT NULL,
    application_id INTEGER NOT NULL,
    file_path VARCHAR(256) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES application(id)
);
```

### SharedApplications

```sql
CREATE TABLE shared_application (
    id INTEGER PRIMARY KEY,
    application_id INTEGER NOT NULL,
    user_email VARCHAR(120) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (application_id) REFERENCES application(id)
);
```

**Similar schemas for:** Email, Enquiry, Notification, ApiKey, NotificationPreference

---

## Setup

### 1. Environment Variables (`.env`):

```bash
SECRET_KEY=your-secret-key
DATABASE_URL=sqlite:///app_engine.db
UPLOAD_FOLDER=uploads
MAX_CONTENT_LENGTH=52428800
ALLOWED_EXTENSIONS=.py,.js,.ts,.tsx,.jsx,.html,.css,.json,.md,.txt,.yml,.yaml,.dockerfile,.sh,.bat
BLOCKED_EXTENSIONS=.exe,.dll,.so,.dylib,.bin,...
```

### 2. Install & Run:

```bash
cd services/app_engine
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python run.py
# Server runs on http://localhost:5001
```

---

## cURL Examples

**Create Application:**

```bash
curl -X POST http://localhost:5001/api/applications \
  -H "Content-Type: application/json" \
  -d '{
    "name": "my-app",
    "description": "My application",
    "owner_id": 1
  }'
```

**Upload Version:**

```bash
curl -X POST http://localhost:5001/api/applications/1/upload \
  -F "file=@myapp.zip" \
  -F "version_number=1.0.0"
```

**Get Applications:**

```bash
curl http://localhost:5001/api/applications?user_id=1&user_email=user@example.com
```

---

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message"
}
```

Common status codes: 200, 201, 204, 400, 404, 500

---

## Dependencies

- Flask 2.3.0
- Flask-SQLAlchemy 3.0.5
- Flask-Migrate 4.0.4
- Flask-CORS 4.0.0
- Werkzeug 2.3.0
