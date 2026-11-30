"""
Seed demo complaints and assignments for all fieldworkers.
Run: python seed_assignments.py
"""
import pymongo
import datetime
from passlib.context import CryptContext

c = pymongo.MongoClient("mongodb://localhost:27017")
db = c["civicpulse_db"]
now = datetime.datetime.utcnow()
pwd = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ── Ensure all default accounts exist ────────────────────────────────────────
default_users = [
    {"full_name": "Admin User",      "email": "admin@civicpulse.com",   "password": "admin123",   "role": "admin"},
    {"full_name": "Officer Ramesh",  "email": "officer@civicpulse.com", "password": "officer123", "role": "officer"},
    {"full_name": "Kumar Fieldwork", "email": "worker@civicpulse.com",  "password": "worker123",  "role": "fieldworker"},
    {"full_name": "Rahul Citizen",   "email": "citizen@civicpulse.com", "password": "citizen123", "role": "citizen"},
]
for u in default_users:
    if not db["users"].find_one({"email": u["email"]}):
        db["users"].insert_one({
            "full_name": u["full_name"], "email": u["email"],
            "hashed_password": pwd.hash(u["password"]),
            "phone_number": None, "role": u["role"],
            "department_id": None, "is_active": True,
            "created_at": now, "updated_at": now,
        })
        print(f"Created user: {u['email']}")

# ── Ensure departments exist ──────────────────────────────────────────────────
default_depts = [
    {"department_name": "Roads & Infrastructure", "contact_email": "roads@civic.gov"},
    {"department_name": "Water Supply",           "contact_email": "water@civic.gov"},
    {"department_name": "Sanitation & Garbage",   "contact_email": "sanitation@civic.gov"},
    {"department_name": "Streetlights & Electrical", "contact_email": "lights@civic.gov"},
]
for d in default_depts:
    if not db["departments"].find_one({"department_name": d["department_name"]}):
        db["departments"].insert_one({**d, "description": "", "created_at": now, "updated_at": now})
        print(f"Created dept: {d['department_name']}")

# ── Get all fieldworkers ──────────────────────────────────────────────────────
fieldworkers = list(db["users"].find({"role": "fieldworker", "is_active": True}))
citizens = list(db["users"].find({"role": "citizen", "is_active": True}))
dept = db["departments"].find_one({"department_name": "Streetlights & Electrical"})
dept_id = str(dept["_id"]) if dept else None

if not citizens:
    print("No citizens found, cannot seed complaints.")
    c.close()
    exit()

citizen_id = str(citizens[0]["_id"])

# Demo complaints to seed
demo_complaints = [
    {
        "complaint_title": "Street Light Not Working",
        "description": "The street light near the main junction has been broken for 3 days causing safety issues at night.",
        "category": "Streetlights",
        "location_address": "Main Junction, Anna Nagar",
        "latitude": 13.0827, "longitude": 80.2707,
        "scpi_score": 65.0,
    },
    {
        "complaint_title": "Pothole on Main Road",
        "description": "Large pothole on the main road causing accidents and vehicle damage near the bus stop.",
        "category": "Roads",
        "location_address": "Bus Stop, T Nagar",
        "latitude": 13.0418, "longitude": 80.2341,
        "scpi_score": 72.5,
    },
    {
        "complaint_title": "Garbage Not Collected",
        "description": "Garbage has not been collected for 5 days in our street causing health hazards.",
        "category": "Sanitation",
        "location_address": "5th Street, Adyar",
        "latitude": 13.0012, "longitude": 80.2565,
        "scpi_score": 55.0,
    },
]

# Assign one complaint per fieldworker
for i, worker in enumerate(fieldworkers):
    worker_id = str(worker["_id"])
    # Check if already has assignments
    existing = db["complaint_assignments"].count_documents({"assigned_worker_id": worker_id})
    if existing > 0:
        print(f"Worker {worker['email']} already has {existing} assignment(s), skipping.")
        continue

    # Pick a complaint template
    tmpl = demo_complaints[i % len(demo_complaints)]

    # Insert complaint
    comp_doc = {
        **tmpl,
        "citizen_id": citizen_id,
        "department_id": dept_id,
        "image_path": None,
        "status": "In Progress",
        "trust_status": "Verified",
        "created_at": now,
        "updated_at": now,
    }
    comp_result = db["complaints"].insert_one(comp_doc)
    comp_id = str(comp_result.inserted_id)

    # Insert assignment
    db["complaint_assignments"].insert_one({
        "complaint_id": comp_id,
        "assigned_officer_id": None,
        "assigned_worker_id": worker_id,
        "assigned_at": now,
        "assignment_status": "Pending",
    })

    # Notification
    db["notifications"].insert_one({
        "user_id": worker_id,
        "complaint_id": comp_id,
        "message": f"New task assigned: '{tmpl['complaint_title']}'.",
        "is_read": False,
        "created_at": now,
    })

    print(f"Assigned '{tmpl['complaint_title']}' to {worker['email']}")

print("\nDone! All fieldworkers now have at least 1 assigned task.")
c.close()
