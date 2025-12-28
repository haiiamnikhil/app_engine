# Application Management Platform Documentation

## 1. Executive Summary

The Application Management Platform is a modern, microservices-based system designed to manage the lifecycle of software applications. It provides a robust backend for authentication and application management, coupled with a responsive React frontend. Key features include user authentication, application creation and versioning, file uploads (ZIP support), documentation viewing, and team collaboration through application sharing.

## 2. System Architecture

The application follows a microservices architecture, separating concerns into distinct services for better scalability and maintainability.

```mermaid
graph TD
    Client[Frontend (React/Vite)]
    Auth[Auth Service (FastAPI)]
    AppEngine[App Engine Service (FastAPI)]
    DB[(PostgreSQL Database)]

    Client -->|Auth Requests| Auth
    Client -->|App Management| AppEngine
    Auth -->|User Data| DB
    AppEngine -->|App Data| DB
```

### Components

- **Frontend**: A Single Page Application (SPA) built with React, TypeScript, and Vite. It uses TailwindCSS for styling and interacts with backend services via REST APIs.
- **Auth Service (Port 5000)**: Handles user registration, login (JWT), and profile management.
- **App Engine Service (Port 5001)**: The core service for managing applications, versions, files, emails, enquiries, and notifications.
- **Database**: PostgreSQL is used as the primary data store, accessed via SQLAlchemy (Async) with Alembic for migrations.

## 3. Technology Stack

### Frontend

- **Framework**: React 18
- **Build Tool**: Vite
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **HTTP Client**: Axios (implied)

### Backend

- **Framework**: FastAPI (Python 3.11+)
- **ORM**: SQLAlchemy 2.0 (Async)
- **Migrations**: Alembic
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Pydantic

### Infrastructure

- **Database**: PostgreSQL 15+
- **Containerization**: Docker (Partial support)

## 4. Setup and Installation

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 15+

### Backend Setup

The backend consists of two services: `auth` and `app_engine`. Both share a similar setup process.

#### 1. Auth Service

```bash
cd services/auth
# Windows Setup
setup_env.bat
# Or Manual:
# python -m venv venv
# venv\Scripts\activate
# pip install -r requirements.txt

# Configuration
copy .env.example .env
# Edit .env with your DB credentials

# Database Init
flask db init
flask db migrate -m "Initial migration"
flask db upgrade

# Run
python run.py
```

#### 2. App Engine Service

```bash
cd services/app_engine
# Windows Setup
setup_env.bat
# Or Manual:
# python -m venv venv
# venv\Scripts\activate
# pip install -r requirements.txt

# Configuration
copy .env.example .env
# Edit .env with your DB credentials

# Database Init
flask db init
flask db migrate -m "Initial migration"
flask db upgrade

# Run
python run.py
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

> [!IMPORTANT]
> Ensure both backend services are running (Auth on 5000, App Engine on 5001) before starting the frontend.

> [!NOTE] > `docker-compose.yml` is currently missing from the root directory, although referenced in documentation. Manual setup is recommended.

## 5. API Reference

### Auth Service (Port 5000)

| Method | Endpoint         | Description              |
| ------ | ---------------- | ------------------------ |
| POST   | `/auth/register` | Register a new user      |
| POST   | `/auth/login`    | Login and receive JWT    |
| GET    | `/auth/user`     | Get current user profile |
| PUT    | `/auth/user`     | Update user profile      |

### App Engine Service (Port 5001)

**Applications**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/applications` | List applications |
| POST | `/api/applications` | Create application |
| DELETE | `/api/applications/{id}` | Delete application |
| POST | `/api/applications/{id}/share` | Share application |

**Versions**
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/applications/{id}/upload` | Upload version (ZIP) |
| GET | `/api/applications/{id}/versions` | List versions |
| GET | `/api/applications/{id}/versions/{vid}/download` | Download version |
| GET | `/api/applications/{id}/versions/{vid}/files` | List files in version |
| GET | `/api/applications/{id}/versions/{vid}/files/{path}` | Get file content |

**Documentation**
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/applications/{id}/documentation` | Get app documentation |
| PUT | `/api/applications/{id}/documentation` | Update app documentation |

**Other Features**

- **Emails**: Internal email system (`/api/emails`)
- **Enquiries**: Support ticket system (`/api/enquiries`)
- **Notifications**: User notifications (`/api/notifications`)
- **Stats**: User statistics (`/api/stats`)

## 6. Database Schema

### Core Entities

- **User**: Stores authentication and profile info.
- **Application**: Represents a software project. Owned by a User.
- **Version**: A specific snapshot of an Application. Contains file path and version number.
- **SharedApplication**: Many-to-Many link between Applications and Users (via email) for collaboration.

```mermaid
erDiagram
    User ||--o{ Application : owns
    User ||--o{ SharedApplication : "access via email"
    Application ||--o{ Version : has
    Application ||--o{ SharedApplication : "shared with"
    User {
        int id
        string username
        string email
        string role
    }
    Application {
        int id
        string name
        string description
        int owner_id
    }
    Version {
        int id
        string version_number
        string file_path
    }
```

## 7. Troubleshooting

- **Database Connection**: Ensure PostgreSQL is running and credentials in `.env` match.
- **CORS Errors**: Check if `Flask-CORS` is correctly configured in `app/__init__.py` or `main.py` if frontend cannot talk to backend.
- **Upload Issues**: Ensure `UPLOAD_FOLDER` exists and has write permissions.
- **Missing Dependencies**: Run `pip install -r requirements.txt` in both service directories.
