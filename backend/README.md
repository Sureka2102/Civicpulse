# CivicPulse AI — Backend

FastAPI backend for the AI-Driven Smart Civic Priority Index and Trust Framework.

## Tech Stack

- Python 3.11+
- FastAPI 0.115
- PostgreSQL + SQLAlchemy 2.0 ORM
- Alembic migrations
- JWT authentication (python-jose)
- Passlib bcrypt password hashing
- Pydantic v2 validation
- Uvicorn ASGI server

---

## Quick Start

### 1. Prerequisites

- Python 3.11+
- PostgreSQL 14+ running locally
- Node.js 18+ (for frontend)

### 2. Create the database

```sql
CREATE DATABASE civicpulse_db;
```

### 3. Install dependencies

```bash
cd backend
pip install psycopg2-binary --only-binary=:all:
pip install -r requirements.txt
```

### 4. Configure environment

```bash
cp .env.example .env
# Edit .env — set DATABASE_URL, JWT_SECRET_KEY
```

### 5. Run database migrations

```bash
alembic upgrade head
```

### 6. Seed demo data

```bash
python seed_db.py
```

This creates 7 departments and 4 demo users:

| Role        | Email               | Password   |
|-------------|---------------------|------------|
| Citizen     | citizen@demo.com    | demo1234   |
| Officer     | officer@demo.com    | demo1234   |
| Field Worker| worker@demo.com     | demo1234   |
| Admin       | admin@demo.com      | demo1234   |

### 7. Start the server

```bash
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

---

## Environment Variables

| Variable                    | Description                          | Default                        |
|-----------------------------|--------------------------------------|--------------------------------|
| `DATABASE_URL`              | PostgreSQL connection string         | postgresql://...               |
| `JWT_SECRET_KEY`            | Secret key for JWT signing           | (required)                     |
| `JWT_ALGORITHM`             | JWT algorithm                        | HS256                          |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry                       | 10080 (7 days)                 |
| `UPLOAD_DIR`                | Directory for uploaded files         | uploads                        |
| `MAX_FILE_SIZE_MB`          | Max upload size                      | 5                              |
| `FRONTEND_URL`              | Frontend origin for CORS             | http://localhost:3000          |

---

## API Routes

All routes are prefixed with `/api/v2`.

### Authentication
| Method | Path              | Description              | Auth     |
|--------|-------------------|--------------------------|----------|
| POST   | /auth/register    | Register new user        | Public   |
| POST   | /auth/login       | Login, get JWT token     | Public   |
| GET    | /auth/me          | Get current user         | Required |
| PUT    | /auth/me          | Update profile           | Required |

### Complaints
| Method | Path                                    | Description                  | Role              |
|--------|-----------------------------------------|------------------------------|-------------------|
| POST   | /complaints                             | Submit complaint             | Citizen           |
| GET    | /complaints                             | List complaints (role-scoped)| Any               |
| GET    | /complaints/{id}                        | Get complaint detail         | Any               |
| PUT    | /complaints/{id}/status                 | Update status                | Officer, Admin    |
| PUT    | /complaints/{id}/trust                  | Update CivicTrust status     | Officer, Admin    |
| PUT    | /complaints/{id}/assign/department      | Assign to department         | Officer, Admin    |
| POST   | /complaints/{id}/assign/officer         | Assign officer               | Admin             |
| POST   | /complaints/{id}/assign/worker          | Assign field worker          | Officer, Admin    |
| GET    | /complaints/{id}/history                | Status history               | Any               |
| POST   | /complaints/{id}/image                  | Upload complaint image       | Citizen           |
| POST   | /complaints/{id}/evidence               | Upload resolution evidence   | Worker, Officer   |

### Dashboard
| Method | Path                | Description              | Role        |
|--------|---------------------|--------------------------|-------------|
| GET    | /dashboard/citizen  | Citizen stats            | Citizen     |
| GET    | /dashboard/officer  | Officer stats            | Officer     |
| GET    | /dashboard/worker   | Worker task stats        | Field Worker|
| GET    | /dashboard/admin    | System-wide stats        | Admin       |

### Notifications
| Method | Path                        | Description           | Auth     |
|--------|-----------------------------|-----------------------|----------|
| GET    | /notifications              | Get my notifications  | Required |
| PUT    | /notifications/{id}/read    | Mark one read         | Required |
| PUT    | /notifications/read-all     | Mark all read         | Required |

### Departments
| Method | Path                | Description           | Role     |
|--------|---------------------|-----------------------|----------|
| GET    | /departments        | List departments      | Any      |
| POST   | /departments        | Create department     | Admin    |
| PUT    | /departments/{id}   | Update department     | Admin    |

### Users (Admin)
| Method | Path                      | Description        | Role  |
|--------|---------------------------|--------------------|-------|
| GET    | /users                    | List all users     | Admin |
| GET    | /users/{id}               | Get user           | Admin |
| PUT    | /users/{id}/role          | Change role        | Admin |
| PUT    | /users/{id}/deactivate    | Deactivate user    | Admin |

### GIS
| Method | Path          | Description                        | Auth     |
|--------|---------------|------------------------------------|----------|
| GET    | /gis/markers  | Complaint map markers (filterable) | Required |

Query params: `department_id`, `status`, `min_lat`, `max_lat`, `min_lng`, `max_lng`

### Audit Logs
| Method | Path    | Description      | Role  |
|--------|---------|------------------|-------|
| GET    | /audit  | Get audit logs   | Admin |

### AI Services (Provisional)
| Method | Path           | Description                    | Auth     |
|--------|----------------|--------------------------------|----------|
| POST   | /ai/scpi       | Calculate SCPI score           | Required |
| POST   | /ai/civictrust | CivicTrust placeholder assess  | Required |

### Assignments
| Method | Path                        | Description              | Role              |
|--------|-----------------------------|--------------------------|-------------------|
| PUT    | /assignments/{id}/status    | Update assignment status | Worker, Officer   |

---

## Running Tests

```bash
# Tests use SQLite in-memory — no PostgreSQL needed
pytest tests/test_api.py -v
```

42 tests covering: health, auth, JWT, RBAC, complaints, status updates, assignments, notifications, dashboards, SCPI, CivicTrust, GIS, departments, audit logs.

---

## Database Migrations

```bash
# Apply all migrations
alembic upgrade head

# Create a new migration after model changes
alembic revision --autogenerate -m "description"

# Rollback one step
alembic downgrade -1
```

---

## Project Structure

```
backend/
├── app/
│   ├── main.py           # FastAPI app, CORS, routers, lifespan
│   ├── config.py         # Settings from .env
│   ├── database.py       # SQLAlchemy engine, session, Base
│   ├── models/
│   │   └── models.py     # All ORM models (8 tables)
│   ├── schemas/
│   │   └── schemas.py    # Pydantic request/response schemas
│   ├── routes/
│   │   ├── auth.py       # Register, login, /me
│   │   ├── complaints.py # Full complaint lifecycle
│   │   ├── dashboard.py  # Role-specific dashboards
│   │   ├── notifications.py
│   │   ├── admin.py      # Departments + users management
│   │   ├── gis_audit.py  # GIS markers + audit logs
│   │   ├── ai_routes.py  # SCPI + CivicTrust endpoints
│   │   └── assignments.py# Worker task status updates
│   ├── utils/
│   │   ├── auth.py       # JWT, password hashing, RBAC
│   │   ├── files.py      # Secure file upload handler
│   │   └── helpers.py    # Audit log + notification helpers
│   └── ai/
│       ├── scpi.py       # Provisional SCPI calculator
│       └── civictrust.py # Provisional CivicTrust assessor
├── alembic/              # Database migrations
├── tests/
│   └── test_api.py       # 42 automated tests
├── uploads/
│   ├── complaints/       # Complaint images
│   └── evidence/         # Resolution before/after images
├── seed_db.py            # Demo data seeder
├── .env.example
├── requirements.txt
└── README.md
```
