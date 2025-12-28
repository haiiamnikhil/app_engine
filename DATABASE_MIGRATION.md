# Database Migration Guide

## Option 1: Using Docker (Recommended)

### Step 1: Start Docker Desktop

Make sure Docker Desktop is running on your machine.

### Step 2: Start PostgreSQL with Docker Compose

```bash
docker-compose up -d postgres
```

This will:

- Start PostgreSQL 15 container
- Create database named `app_engine`
- Set username: `postgres`, password: `admin`
- Expose on port 5432

### Step 3: Wait for PostgreSQL to be Ready

```bash
# Wait about 5-10 seconds for PostgreSQL to initialize
timeout /t 10
```

### Step 4: Run Migrations

**Auth Service:**

```bash
cd services\auth
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
cd ..\..
```

**App Engine Service:**

```bash
cd services\app_engine
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
cd ..\..
```

---

## Option 2: Using Local PostgreSQL

### Step 1: Install PostgreSQL

Download and install from: https://www.postgresql.org/download/windows/

During installation:

- Username: `postgres`
- Password: `admin` (or your choice, update `.env` files accordingly)
- Port: `5432`

### Step 2: Add PostgreSQL to PATH

Add to System PATH: `C:\Program Files\PostgreSQL\15\bin`

### Step 3: Create Database

Open Command Prompt:

```bash
psql -U postgres
CREATE DATABASE app_engine;
\q
```

### Step 4: Run Migrations

Execute the migration script:

```bash
migrate_database.bat
```

OR manually:

**Auth Service:**

```bash
cd services\auth
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

**App Engine Service:**

```bash
cd services\app_engine
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

---

## Verify Migrations

### Check Database Tables

```bash
psql -U postgres -d app_engine -c "\dt"
```

You should see:

- `users` (from auth service)
- `applications`, `versions`, `shared_applications`
- `emails`, `enquiries`, `notifications`
- `notification_preferences`, `api_keys`
- `alembic_version` (migration tracking)

### Check Migration Status

**Auth Service:**

```bash
cd services\auth
alembic current
```

**App Engine Service:**

```bash
cd services\app_engine
alembic current
```

Both should show the latest migration revision.

---

## Troubleshooting

### Issue: "psql is not recognized"

**Solution:** PostgreSQL is not installed or not in PATH

- Install PostgreSQL OR
- Use Docker option

### Issue: "docker daemon is not running"

**Solution:** Start Docker Desktop application

### Issue: "database already exists"

**Solution:** This is fine, migrations will still work

### Issue: "relation already exists"

**Solution:** Drop and recreate database:

```bash
psql -U postgres
DROP DATABASE app_engine;
CREATE DATABASE app_engine;
\q
```

Then run migrations again.

### Issue: "No changes in schema detected"

**Solution:** Models are already in sync with database, nothing to migrate

---

## Quick Start (Docker)

```bash
# 1. Start PostgreSQL
docker-compose up -d postgres

# 2. Wait for startup
timeout /t 10

# 3. Migrate Auth
cd services\auth && alembic revision --autogenerate -m "Initial" && alembic upgrade head && cd ..\..

# 4. Migrate App Engine
cd services\app_engine && alembic revision --autogenerate -m "Initial" && alembic upgrade head && cd ..\..

# 5. Start services
start_services.bat
```

---

## After Migration

Once migrations are complete, you can:

1. **Start Services:**

   ```bash
   start_services.bat
   ```

2. **Access API Documentation:**

   - Auth: http://localhost:5000/docs
   - App Engine: http://localhost:5001/docs

3. **Test Endpoints:**
   - Register a user
   - Login to get token
   - Create an application
   - Upload a version
