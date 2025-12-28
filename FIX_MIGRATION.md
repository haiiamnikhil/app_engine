# Quick Migration Fix for PostgreSQL

## Environment Setup

**Auth Service:** Copy `.env.example` to `.env` in `services/auth/` and update password if needed

**App Engine Service:** Copy `.env.example` to `.env` in `services/app_engine/` and update password if needed

Default values should work:

- DB_USER=postgres
- DB_PASSWORD=admin
- DB_HOST=localhost
- DB_PORT=5432
- DB_NAME=app_engine

## Run Migrations

### Step 1: Create Database (if not exists)

Open PowerShell and run:

```powershell
$env:PGPASSWORD="admin"
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres -c "CREATE DATABASE app_engine;"
```

### Step 2: Auth Service Migration

```bash
cd services\auth
python -m alembic revision --autogenerate -m "Initial migration"
python -m alembic upgrade head
cd ..\..
```

### Step 3: App Engine Service Migration

```bash
cd services\app_engine
python -m alembic revision --autogenerate -m "Initial migration"
python -m alembic upgrade head
cd ..\..
```

### Step 4: Verify

```powershell
$env:PGPASSWORD="admin"
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres -d app_engine -c "\dt"
```

## One-Line PowerShell Script

Run this in PowerShell (from project root):

```powershell
# Set password
$env:PGPASSWORD="admin"

# Create database
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres -c "CREATE DATABASE app_engine;" 2>$null

# Migrate Auth
cd services\auth
python -m alembic revision --autogenerate -m "Initial"
python -m alembic upgrade head
cd ..\..

# Migrate App Engine
cd services\app_engine
python -m alembic revision --autogenerate -m "Initial"
python -m alembic upgrade head
cd ..\..

# Verify
& "C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres -d app_engine -c "\dt"
```

## Troubleshooting

**Password Error:** Update `$env:PGPASSWORD="your_password"` with your actual PostgreSQL password

**Import Errors:** Make sure you're in the project root and have installed requirements:

```bash
cd services\auth
pip install -r requirements.txt
cd ..\app_engine
pip install -r requirements.txt
```
