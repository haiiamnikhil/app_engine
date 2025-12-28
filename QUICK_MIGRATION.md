# Quick Migration Steps

## Prerequisites
PostgreSQL 14 is installed at: `C:\Program Files\PostgreSQL\14`

## Step 1: Create Database

Open a new terminal and run:
```bash
"C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres
```

When prompted, enter your PostgreSQL password (default: `admin` or `postgres`)

Then run:
```sql
CREATE DATABASE app_engine;
\q
```

## Step 2: Run Auth Service Migration

```bash
cd d:\Projects\app_engine\services\auth
python -m alembic revision --autogenerate -m "Initial migration"
python -m alembic upgrade head
```

## Step 3: Run App Engine Service Migration

```bash
cd d:\Projects\app_engine\services\app_engine
python -m alembic revision --autogenerate -m "Initial migration"
python -m alembic upgrade head
```

## Step 4: Verify

```bash
"C:\Program Files\PostgreSQL\14\bin\psql.exe" -U postgres -d app_engine -c "\dt"
```

You should see all tables created.

## Alternative: Use the Script

Simply run:
```bash
.\run_migrations.bat
```

And follow the prompts. You'll need to enter your PostgreSQL password once for database creation.
