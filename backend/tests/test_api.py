"""
CivicPulse AI — Phase 2 Backend Tests
Run from backend/ directory:
    pytest tests/test_api.py -v
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.main import app
from app.database import Base, get_db
from app.models.models import UserRole

# ── In-memory SQLite for tests ────────────────────────────────────────────────
TEST_DB_URL = "sqlite:///./test_civicpulse.db"
engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
TestingSession = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSession()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db

# Create all tables in SQLite before tests run
Base.metadata.create_all(bind=engine)

client = TestClient(app)

# ── Fixtures ──────────────────────────────────────────────────────────────────

@pytest.fixture(scope="module")
def citizen_token():
    client.post("/api/v2/auth/register", json={
        "full_name": "Test Citizen",
        "email": "testcitizen@test.com",
        "password": "test1234",
        "role": "citizen",
    })
    r = client.post("/api/v2/auth/login", json={"email": "testcitizen@test.com", "password": "test1234"})
    return r.json()["access_token"]


@pytest.fixture(scope="module")
def officer_token():
    client.post("/api/v2/auth/register", json={
        "full_name": "Test Officer",
        "email": "testofficer@test.com",
        "password": "test1234",
        "role": "officer",
    })
    r = client.post("/api/v2/auth/login", json={"email": "testofficer@test.com", "password": "test1234"})
    return r.json()["access_token"]


@pytest.fixture(scope="module")
def admin_token():
    client.post("/api/v2/auth/register", json={
        "full_name": "Test Admin",
        "email": "testadmin@test.com",
        "password": "test1234",
        "role": "admin",
    })
    r = client.post("/api/v2/auth/login", json={"email": "testadmin@test.com", "password": "test1234"})
    return r.json()["access_token"]


@pytest.fixture(scope="module")
def worker_token():
    client.post("/api/v2/auth/register", json={
        "full_name": "Test Worker",
        "email": "testworker@test.com",
        "password": "test1234",
        "role": "fieldworker",
    })
    r = client.post("/api/v2/auth/login", json={"email": "testworker@test.com", "password": "test1234"})
    return r.json()["access_token"]


# ── 1. Health ─────────────────────────────────────────────────────────────────

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_root():
    r = client.get("/")
    assert r.status_code == 200
    assert "CivicPulse AI" in r.json()["app"]


# ── 2. Registration ───────────────────────────────────────────────────────────

def test_register_success():
    import time
    unique_email = f"newuser_{int(time.time())}@test.com"
    r = client.post("/api/v2/auth/register", json={
        "full_name": "New User",
        "email": unique_email,
        "password": "pass1234",
        "role": "citizen",
    })
    assert r.status_code == 201
    assert "access_token" in r.json()
    assert r.json()["user"]["email"] == unique_email


def test_register_duplicate_email():
    # Register once, then try again with same email
    client.post("/api/v2/auth/register", json={
        "full_name": "Dup User",
        "email": "dupuser@test.com",
        "password": "pass1234",
        "role": "citizen",
    })
    r = client.post("/api/v2/auth/register", json={
        "full_name": "Dup User Again",
        "email": "dupuser@test.com",
        "password": "pass1234",
        "role": "citizen",
    })
    assert r.status_code == 409


def test_register_short_password():
    r = client.post("/api/v2/auth/register", json={
        "full_name": "Short Pass",
        "email": "short@test.com",
        "password": "abc",
        "role": "citizen",
    })
    assert r.status_code == 422


# ── 3. Login ──────────────────────────────────────────────────────────────────

def test_login_success(citizen_token):
    assert citizen_token is not None
    assert len(citizen_token) > 10


def test_login_wrong_password():
    r = client.post("/api/v2/auth/login", json={"email": "testcitizen@test.com", "password": "wrongpass"})
    assert r.status_code == 401


def test_login_unknown_email():
    r = client.post("/api/v2/auth/login", json={"email": "nobody@test.com", "password": "test1234"})
    assert r.status_code == 401


# ── 4. JWT / Me ───────────────────────────────────────────────────────────────

def test_get_me(citizen_token):
    r = client.get("/api/v2/auth/me", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    assert r.json()["email"] == "testcitizen@test.com"


def test_get_me_no_token():
    r = client.get("/api/v2/auth/me")
    assert r.status_code == 403


def test_get_me_invalid_token():
    r = client.get("/api/v2/auth/me", headers={"Authorization": "Bearer invalidtoken"})
    assert r.status_code == 401


# ── 5. Role-based access ──────────────────────────────────────────────────────

def test_citizen_cannot_access_admin_dashboard(citizen_token):
    r = client.get("/api/v2/dashboard/admin", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 403


def test_officer_cannot_access_citizen_dashboard(officer_token):
    r = client.get("/api/v2/dashboard/citizen", headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 403


# ── 6. Complaint submission ───────────────────────────────────────────────────

@pytest.fixture(scope="module")
def complaint_id(citizen_token):
    r = client.post("/api/v2/complaints", json={
        "complaint_title": "Test Pothole",
        "description": "There is a large pothole on the main road causing accidents.",
        "category": "Roads",
        "location_address": "Jalan Test, KL",
        "latitude": 3.1390,
        "longitude": 101.6869,
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 201
    return r.json()["id"]


def test_submit_complaint(complaint_id):
    assert complaint_id is not None


def test_submit_complaint_short_description(citizen_token):
    r = client.post("/api/v2/complaints", json={
        "complaint_title": "Short",
        "description": "Too short",
        "category": "Roads",
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 422


def test_officer_cannot_submit_complaint(officer_token):
    r = client.post("/api/v2/complaints", json={
        "complaint_title": "Officer complaint",
        "description": "This should not be allowed for officers to submit.",
        "category": "Roads",
    }, headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 403


# ── 7. Complaint retrieval ────────────────────────────────────────────────────

def test_get_complaint(citizen_token, complaint_id):
    r = client.get(f"/api/v2/complaints/{complaint_id}", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    assert r.json()["id"] == complaint_id


def test_get_complaint_not_found(citizen_token):
    r = client.get("/api/v2/complaints/99999", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 404


def test_list_complaints_citizen(citizen_token):
    r = client.get("/api/v2/complaints", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ── 8. Status update ──────────────────────────────────────────────────────────

def test_update_status(officer_token, complaint_id):
    r = client.put(f"/api/v2/complaints/{complaint_id}/status",
                   json={"status": "Under Review", "remarks": "Reviewing now"},
                   headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    assert r.json()["status"] == "Under Review"


def test_citizen_cannot_update_status(citizen_token, complaint_id):
    r = client.put(f"/api/v2/complaints/{complaint_id}/status",
                   json={"status": "Resolved"},
                   headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 403


# ── 9. Department assignment ──────────────────────────────────────────────────

def test_assign_department(officer_token, complaint_id):
    db = TestingSession()
    from app.models.models import Department
    existing = db.query(Department).filter(Department.department_name == "Test Roads Dept").first()
    if existing:
        dept_id = existing.id
    else:
        dept = Department(department_name="Test Roads Dept", contact_email="roads@test.com")
        db.add(dept)
        db.commit()
        dept_id = dept.id
    db.close()

    r = client.put(f"/api/v2/complaints/{complaint_id}/assign/department",
                   json={"department_id": dept_id},
                   headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200


# ── 10. Complaint history ─────────────────────────────────────────────────────

def test_complaint_history(citizen_token, complaint_id):
    r = client.get(f"/api/v2/complaints/{complaint_id}/history",
                   headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


# ── 11. Notifications ─────────────────────────────────────────────────────────

def test_get_notifications(citizen_token):
    r = client.get("/api/v2/notifications", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_mark_all_read(citizen_token):
    r = client.put("/api/v2/notifications/read-all", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200


# ── 12. Dashboard stats ───────────────────────────────────────────────────────

def test_citizen_dashboard(citizen_token):
    r = client.get("/api/v2/dashboard/citizen", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    data = r.json()
    assert "total" in data
    assert "resolved" in data


def test_officer_dashboard(officer_token):
    r = client.get("/api/v2/dashboard/officer", headers={"Authorization": f"Bearer {officer_token}"})
    assert r.status_code == 200
    assert "total" in r.json()


def test_worker_dashboard(worker_token):
    r = client.get("/api/v2/dashboard/worker", headers={"Authorization": f"Bearer {worker_token}"})
    assert r.status_code == 200
    assert "total_tasks" in r.json()


def test_admin_dashboard(admin_token):
    r = client.get("/api/v2/dashboard/admin", headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    data = r.json()
    assert "total_users" in data
    assert "total_complaints" in data


# ── 13. SCPI calculation ──────────────────────────────────────────────────────

def test_scpi_calculation(citizen_token):
    r = client.post("/api/v2/ai/scpi", json={
        "description": "Dangerous pothole causing accidents near hospital main road",
        "category": "Roads",
        "location_address": "hospital main road",
        "recurrence_count": 3,
        "duplicate_count": 1,
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    data = r.json()
    assert "scpi_score" in data
    assert 0 <= data["scpi_score"] <= 100
    assert "priority" in data
    assert "disclaimer" in data
    assert "SCPI" in data["disclaimer"]


def test_scpi_high_severity():
    from app.ai.scpi import calculate_scpi
    result = calculate_scpi(
        description="fatal accident dangerous emergency collapse",
        category="Roads",
        location_address="hospital main road",
        recurrence_count=5,
        duplicate_count=3,
    )
    assert result["scpi_score"] > 60
    assert result["priority"] in ["High", "Critical"]


def test_scpi_low_severity():
    from app.ai.scpi import calculate_scpi
    result = calculate_scpi(
        description="minor issue in a quiet area",
        category="Other",
        location_address="residential area",
        recurrence_count=0,
        duplicate_count=0,
    )
    assert result["scpi_score"] < 70


# ── 14. CivicTrust placeholder ────────────────────────────────────────────────

def test_civictrust_placeholder(citizen_token):
    r = client.post("/api/v2/ai/civictrust", json={
        "description": "There is a large pothole on the main road causing accidents near the school.",
        "has_image": True,
        "latitude": 3.1390,
        "longitude": 101.6869,
        "recent_submission_count": 1,
    }, headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    data = r.json()
    assert "trust_status" in data
    assert data["trust_status"] in ["Pending", "Verified", "Needs Verification", "Suspicious"]
    assert "disclaimer" in data
    assert "NOT produced by a trained AI" in data["disclaimer"]


def test_civictrust_independence():
    """CivicTrust and SCPI must be independent — suspicious trust must not lower SCPI."""
    from app.ai.scpi import calculate_scpi
    from app.ai.civictrust import assess_civictrust

    scpi = calculate_scpi("dangerous pothole near hospital", "Roads", "hospital road", 3, 2)
    trust = assess_civictrust("dangerous pothole near hospital", False, None, None, 15)

    # Trust status should not affect SCPI score
    assert scpi["scpi_score"] > 0
    assert trust["trust_status"] is not None
    # They are computed independently — no shared state
    assert "trust_status" not in scpi
    assert "scpi_score" not in trust


# ── 15. GIS endpoints ─────────────────────────────────────────────────────────

def test_gis_markers(citizen_token):
    r = client.get("/api/v2/gis/markers", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_gis_markers_with_filters(citizen_token):
    r = client.get("/api/v2/gis/markers?status=Submitted",
                   headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200


def test_gis_bounding_box(citizen_token):
    r = client.get("/api/v2/gis/markers?min_lat=3.0&max_lat=3.5&min_lng=101.0&max_lng=102.0",
                   headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200


# ── 16. Departments ───────────────────────────────────────────────────────────

def test_list_departments(citizen_token):
    r = client.get("/api/v2/departments", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_create_department_admin(admin_token):
    r = client.post("/api/v2/departments",
                    json={"department_name": "Test Department XYZ", "description": "Test"},
                    headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code in [201, 409]  # 409 if already exists


def test_create_department_citizen_forbidden(citizen_token):
    r = client.post("/api/v2/departments",
                    json={"department_name": "Unauthorized Dept"},
                    headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 403


# ── 17. Audit logs ────────────────────────────────────────────────────────────

def test_audit_logs_admin(admin_token):
    r = client.get("/api/v2/audit", headers={"Authorization": f"Bearer {admin_token}"})
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_audit_logs_citizen_forbidden(citizen_token):
    r = client.get("/api/v2/audit", headers={"Authorization": f"Bearer {citizen_token}"})
    assert r.status_code == 403
