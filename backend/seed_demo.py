"""
Seed script for CivicPulse AI Phase 2
Run from backend folder: python seed_demo.py
Creates demo users + sample complaints in MongoDB
"""
import asyncio
from datetime import datetime, timezone, timedelta
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from bson import ObjectId

MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "civicpulse_db"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def now():
    return datetime.now(timezone.utc).replace(tzinfo=None)

def days_ago(n):
    return (datetime.now(timezone.utc) - timedelta(days=n)).replace(tzinfo=None)

async def seed():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]

    # Clear existing demo data
    await db["users"].delete_many({"email": {"$in": [
        "citizen@demo.com", "officer@demo.com", "worker@demo.com", "admin@demo.com", "priya@demo.com"
    ]}})
    await db["departments"].delete_many({})
    await db["complaints"].delete_many({})
    await db["notifications"].delete_many({})
    await db["audit_logs"].delete_many({})
    print("Cleared existing demo data.")

    # ── Departments ──────────────────────────────────────────────────────────
    dept_docs = [
        {"department_name": "Roads & Infrastructure", "description": "Handles road repairs, potholes, and infrastructure", "contact_email": "roads@civic.gov", "created_at": now(), "updated_at": now()},
        {"department_name": "Water Supply", "description": "Manages water pipelines and supply issues", "contact_email": "water@civic.gov", "created_at": now(), "updated_at": now()},
        {"department_name": "Sanitation & Garbage", "description": "Garbage collection and sanitation", "contact_email": "sanitation@civic.gov", "created_at": now(), "updated_at": now()},
        {"department_name": "Drainage & Sewage", "description": "Drainage systems and sewage management", "contact_email": "drainage@civic.gov", "created_at": now(), "updated_at": now()},
        {"department_name": "Streetlights & Electrical", "description": "Public lighting and electrical infrastructure", "contact_email": "lights@civic.gov", "created_at": now(), "updated_at": now()},
        {"department_name": "Public Health", "description": "Public health and hygiene issues", "contact_email": "health@civic.gov", "created_at": now(), "updated_at": now()},
    ]
    dept_result = await db["departments"].insert_many(dept_docs)
    dept_ids = {dept_docs[i]["department_name"]: str(dept_result.inserted_ids[i]) for i in range(len(dept_docs))}
    print(f"Created {len(dept_docs)} departments.")

    # ── Users ────────────────────────────────────────────────────────────────
    users = [
        {"full_name": "Rahul Sharma",   "email": "citizen@demo.com",  "role": "citizen",     "department_id": None},
        {"full_name": "Priya Nair",     "email": "priya@demo.com",    "role": "citizen",     "department_id": None},
        {"full_name": "Officer Ramesh", "email": "officer@demo.com",  "role": "officer",     "department_id": dept_ids["Roads & Infrastructure"]},
        {"full_name": "Kumar Field",    "email": "worker@demo.com",   "role": "fieldworker", "department_id": dept_ids["Roads & Infrastructure"]},
        {"full_name": "Admin User",     "email": "admin@demo.com",    "role": "admin",       "department_id": None},
    ]
    user_ids = {}
    for u in users:
        doc = {
            "full_name": u["full_name"],
            "email": u["email"],
            "hashed_password": pwd_context.hash("demo1234"),
            "phone_number": None,
            "role": u["role"],
            "department_id": u["department_id"],
            "is_active": True,
            "created_at": now(),
            "updated_at": now(),
        }
        result = await db["users"].insert_one(doc)
        user_ids[u["email"]] = str(result.inserted_id)
    print(f"Created {len(users)} users.")

    citizen1 = user_ids["citizen@demo.com"]
    citizen2 = user_ids["priya@demo.com"]
    officer_id = user_ids["officer@demo.com"]
    worker_id = user_ids["worker@demo.com"]

    # ── Complaints ───────────────────────────────────────────────────────────
    complaints_data = [
        {"complaint_title": "Large pothole near school entrance", "description": "Large pothole near the school entrance. Many students and vehicles are using this road daily and accidents may happen anytime. Urgent repair needed.", "category": "Roads", "citizen_id": citizen1, "location_address": "Jalan Ampang near SK Ampang", "latitude": 3.1580, "longitude": 101.7650, "status": "Submitted", "trust_status": "Verified", "scpi_score": 82.5, "department_id": dept_ids["Roads & Infrastructure"], "days": 1},
        {"complaint_title": "Overflowing garbage bin at market", "description": "Overflowing garbage bin near the main market. Waste is spilling onto the road and causing foul smell. Public health risk for everyone nearby.", "category": "Garbage", "citizen_id": citizen2, "location_address": "Pasar Besar Kuala Lumpur", "latitude": 3.1420, "longitude": 101.6880, "status": "In Progress", "trust_status": "Verified", "scpi_score": 71.0, "department_id": dept_ids["Sanitation & Garbage"], "days": 2},
        {"complaint_title": "Burst water pipe near hospital", "description": "Burst water pipe near the hospital entrance. Water is flooding the road and causing traffic congestion. Emergency vehicles are having difficulty passing.", "category": "Water Supply", "citizen_id": citizen1, "location_address": "Hospital Kuala Lumpur main entrance", "latitude": 3.1720, "longitude": 101.7020, "status": "Assigned", "trust_status": "Verified", "scpi_score": 88.0, "department_id": dept_ids["Water Supply"], "days": 1},
        {"complaint_title": "Blocked drainage at bus stand", "description": "Drainage is completely blocked near the bus stand. Sewage water is overflowing onto the road. Passengers are unable to walk without stepping in dirty water.", "category": "Drainage", "citizen_id": citizen2, "location_address": "Puduraya Bus Terminal", "latitude": 3.1440, "longitude": 101.6990, "status": "Under Review", "trust_status": "Needs Verification", "scpi_score": 65.5, "department_id": dept_ids["Drainage & Sewage"], "days": 3},
        {"complaint_title": "Streetlights not working on main road", "description": "Multiple streetlights are not working on the main road for the past week. Very dark and unsafe at night. Two minor accidents have already occurred.", "category": "Streetlights", "citizen_id": citizen1, "location_address": "Jalan Tun Razak near KLCC", "latitude": 3.1580, "longitude": 101.7120, "status": "Submitted", "trust_status": "Verified", "scpi_score": 74.0, "department_id": dept_ids["Streetlights & Electrical"], "days": 4},
        {"complaint_title": "Road crack near school zone", "description": "Road is severely cracked near the school zone. Heavy vehicles are making it worse every day. Children crossing the road are at risk of injury.", "category": "Roads", "citizen_id": citizen2, "location_address": "SMK Setapak school road", "latitude": 3.2010, "longitude": 101.7180, "status": "Resolved", "trust_status": "Verified", "scpi_score": 79.5, "department_id": dept_ids["Roads & Infrastructure"], "days": 7},
        {"complaint_title": "Garbage not collected for 3 days", "description": "Garbage has not been collected for three days in our residential area. Foul smell everywhere and stray animals are spreading the waste around.", "category": "Garbage", "citizen_id": citizen1, "location_address": "Taman Melati residential area", "latitude": 3.2100, "longitude": 101.7250, "status": "Submitted", "trust_status": "Needs Verification", "scpi_score": 52.0, "department_id": None, "days": 2},
        {"complaint_title": "Water leakage from broken pipeline", "description": "Water leak from a broken pipeline near the main road. Water leakage is continuous and wastage is huge. Road is becoming slippery and dangerous.", "category": "Water Supply", "citizen_id": citizen2, "location_address": "Jalan Ipoh near Sentul", "latitude": 3.1890, "longitude": 101.6870, "status": "In Progress", "trust_status": "Verified", "scpi_score": 68.0, "department_id": dept_ids["Water Supply"], "days": 3},
        {"complaint_title": "Mosquito breeding in stagnant water", "description": "Stagnant water due to blocked drain in residential area. Mosquito breeding is a serious concern. Dengue cases have been reported nearby recently.", "category": "Public Health", "citizen_id": citizen1, "location_address": "Taman Keramat block C", "latitude": 3.1760, "longitude": 101.7340, "status": "Submitted", "trust_status": "Suspicious", "scpi_score": 61.0, "department_id": None, "days": 5},
        {"complaint_title": "Small pothole in residential lane", "description": "Small pothole in the residential lane. Not very dangerous but needs fixing before it gets bigger and causes damage to vehicles.", "category": "Roads", "citizen_id": citizen2, "location_address": "Jalan 3/27A Wangsa Maju", "latitude": 3.2050, "longitude": 101.7300, "status": "Submitted", "trust_status": "Needs Verification", "scpi_score": 38.0, "department_id": None, "days": 8},
    ]

    complaint_ids = []
    for c in complaints_data:
        created = days_ago(c["days"])
        doc = {
            "complaint_title": c["complaint_title"],
            "description": c["description"],
            "category": c["category"],
            "citizen_id": c["citizen_id"],
            "department_id": c["department_id"],
            "location_address": c["location_address"],
            "latitude": c["latitude"],
            "longitude": c["longitude"],
            "image_path": None,
            "status": c["status"],
            "trust_status": c["trust_status"],
            "scpi_score": c["scpi_score"],
            "created_at": created,
            "updated_at": created,
        }
        result = await db["complaints"].insert_one(doc)
        complaint_ids.append(str(result.inserted_id))

    print(f"Created {len(complaints_data)} complaints.")

    # ── Assignment for resolved complaint ────────────────────────────────────
    await db["complaint_assignments"].insert_one({
        "complaint_id": complaint_ids[5],
        "assigned_officer_id": officer_id,
        "assigned_worker_id": worker_id,
        "assigned_at": days_ago(6),
        "assignment_status": "Completed",
    })

    # ── Notifications ────────────────────────────────────────────────────────
    await db["notifications"].insert_many([
        {"user_id": citizen1, "complaint_id": complaint_ids[0], "message": "Your complaint 'Large pothole near school entrance' has been received.", "is_read": False, "created_at": days_ago(1)},
        {"user_id": citizen1, "complaint_id": complaint_ids[2], "message": "Your complaint 'Burst water pipe near hospital' has been assigned to Water Supply department.", "is_read": False, "created_at": days_ago(1)},
        {"user_id": citizen2, "complaint_id": complaint_ids[5], "message": "Your complaint 'Road crack near school zone' has been resolved!", "is_read": False, "created_at": days_ago(1)},
        {"user_id": officer_id, "complaint_id": complaint_ids[0], "message": "New high priority complaint assigned to your department.", "is_read": False, "created_at": days_ago(1)},
        {"user_id": worker_id, "complaint_id": complaint_ids[5], "message": "Task 'Road crack near school zone' has been assigned to you.", "is_read": True, "created_at": days_ago(6)},
    ])
    print("Created notifications.")

    client.close()

    print("\n" + "="*50)
    print("DEMO CREDENTIALS")
    print("="*50)
    print("  Citizen     -> citizen@demo.com  / demo1234")
    print("  Officer     -> officer@demo.com  / demo1234")
    print("  Field Worker-> worker@demo.com   / demo1234")
    print("  Admin       -> admin@demo.com    / demo1234")
    print("="*50)
    print("Seeding complete!")

asyncio.run(seed())
