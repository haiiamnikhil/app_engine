# Microservices Setup Guide

## Directory Structure

```
services/
├── auth/               # Authentication Service (Port 5000)
│   ├── venv/          # Virtual environment (created by setup)
│   ├── app/           # Application code
│   ├── requirements.txt
│   ├── .env.example
│   ├── setup_env.bat
│   └── run.py
│
└── app_engine/        # Application Engine Service (Port 5001)
    ├── venv/          # Virtual environment (created by setup)
    ├── app/           # Application code
    ├── requirements.txt
    ├── .env.example
    ├── setup_env.bat
    └── run.py
```

## Setup Instructions

### Auth Service (Port 5000)

1. Navigate to auth service:

   ```bash
   cd services/auth
   ```

2. Run setup script (Windows):

   ```bash
   setup_env.bat
   ```

3. Update `.env` file with your configuration

4. Initialize database:

   ```bash
   venv\Scripts\activate
   flask db init
   flask db migrate -m "Initial migration"
   flask db upgrade
   ```

5. Run the service:
   ```bash
   python run.py
   ```

### App Engine Service (Port 5001)

1. Navigate to app_engine service:

   ```bash
   cd services/app_engine
   ```

2. Run setup script (Windows):

   ```bash
   setup_env.bat
   ```

3. Update `.env` file with your configuration

4. Initialize database:

   ```bash
   venv\Scripts\activate
   flask db init
   flask db migrate -m "Initial migration"
   flask db upgrade
   ```

5. Run the service:
   ```bash
   python run.py
   ```

## Manual Setup (Alternative)

If you prefer manual setup:

### Auth Service

```bash
cd services/auth
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Edit .env as needed
python run.py
```

### App Engine Service

```bash
cd services/app_engine
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# Edit .env as needed
python run.py
```

## Environment Variables

### Auth Service (.env)

- `SECRET_KEY`: Secret key for JWT tokens
- `DATABASE_URL`: Database connection string
- `FLASK_APP`: Entry point (run.py)
- `FLASK_ENV`: development/production

### App Engine Service (.env)

- `SECRET_KEY`: Secret key for sessions
- `DATABASE_URL`: Database connection string
- `UPLOAD_FOLDER`: Directory for file uploads
- `FLASK_APP`: Entry point (run.py)
- `FLASK_ENV`: development/production
- `MAX_CONTENT_LENGTH`: Maximum upload size in bytes

## Running Both Services

You'll need two terminal windows:

**Terminal 1 (Auth Service):**

```bash
cd services/auth
venv\Scripts\activate
python run.py
```

**Terminal 2 (App Engine Service):**

```bash
cd services/app_engine
venv\Scripts\activate
python run.py
```

## API Endpoints

**Auth Service (http://localhost:5000):**

- POST `/auth/register` - Register new user
- POST `/auth/login` - Login user
- GET `/auth/user` - Get current user
- PUT `/auth/user` - Update user profile

**App Engine Service (http://localhost:5001):**

- Application, Version, Email, Enquiry, Notification, Settings, Stats endpoints
