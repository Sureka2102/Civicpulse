"""
Seed script - generates demo users and ~18 realistic complaints.
Run: python seed.py
"""
import uuid, bcrypt, sys
from datetime import datetime, timezone, timedelta
from database import users_col, complaints_col
from ai_service import analyze_complaint
from civictrust_service import calculate_civictrust
from duplicate_service import detect_duplicates
from scpi_service import calculate_scpi
from routing_service import recommend_department

# ── Clear existing data ───────────────────────────────────────────────────────
complaints_col.delete_many({})
users_col.delete_many({})
print("Cleared existing data.")

# ── Create users ──────────────────────────────────────────────────────────────
def make_user(name, email, password, role):
    uid = str(uuid.uuid4())
    pw_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    users_col.insert_one({"user_id": uid, "name": name, "email": email, "password_hash": pw_hash, "role": role, "created_at": datetime.now(timezone.utc).isoformat()})
    return uid

citizen1 = make_user("Rahul Sharma", "citizen@demo.com", "demo1234", "citizen")
citizen2 = make_user("Priya Nair", "priya@demo.com", "demo1234", "citizen")
citizen3 = make_user("Arjun Mehta", "arjun@demo.com", "demo1234", "citizen")
officer1 = make_user("Officer Ramesh", "officer@demo.com", "demo1234", "officer")
print("Created demo users.")

# ── Seed complaints ───────────────────────────────────────────────────────────
SEED_DATA = [
    # High priority - school pothole (main demo)
    {"description": "Large pothole near the school entrance. Many students and vehicles are using this road and accidents may happen.", "location_type": "School", "latitude": 12.9716, "longitude": 77.5946, "citizen_id": citizen1, "image_url": "", "days_ago": 1},
    {"description": "Huge pothole at school gate causing accidents. Children are at risk every day.", "location_type": "School", "latitude": 12.9718, "longitude": 77.5948, "citizen_id": citizen2, "image_url": "https://via.placeholder.com/400x300?text=Pothole", "days_ago": 2},
    {"description": "Road damage near school. Road is completely broken and dangerous for students.", "location_type": "School", "latitude": 12.9715, "longitude": 77.5944, "citizen_id": citizen3, "image_url": "", "days_ago": 3},
    # Garbage
    {"description": "Garbage has not been collected for three days near the residential area. Foul smell everywhere.", "location_type": "Residential Area", "latitude": 12.9600, "longitude": 77.5800, "citizen_id": citizen1, "image_url": "", "days_ago": 2},
    {"description": "Overflowing garbage bin near the market. Waste is spilling onto the road.", "location_type": "Commercial Area", "latitude": 12.9610, "longitude": 77.5810, "citizen_id": citizen2, "image_url": "https://via.placeholder.com/400x300?text=Garbage", "days_ago": 1},
    # Water leakage
    {"description": "Water leak from a broken pipeline near the main road. Water leakage is continuous and wastage is huge.", "location_type": "Main Road", "latitude": 12.9750, "longitude": 77.6000, "citizen_id": citizen3, "image_url": "", "days_ago": 3},
    {"description": "Burst water pipe near hospital. Water flooding the road and causing traffic.", "location_type": "Hospital", "latitude": 12.9760, "longitude": 77.6010, "citizen_id": citizen1, "image_url": "https://via.placeholder.com/400x300?text=Water+Leak", "days_ago": 1},
    # Drainage
    {"description": "Drainage is completely blocked near the bus stand. Sewage water overflowing onto the road.", "location_type": "Bus Stand", "latitude": 12.9680, "longitude": 77.5900, "citizen_id": citizen2, "image_url": "", "days_ago": 4},
    {"description": "Stagnant water due to blocked drain in residential area. Mosquito breeding is a concern.", "location_type": "Residential Area", "latitude": 12.9650, "longitude": 77.5870, "citizen_id": citizen3, "image_url": "", "days_ago": 5},
    # Streetlight
    {"description": "Streetlight not working near the bus stand for the past week. Very dark and unsafe at night.", "location_type": "Bus Stand", "latitude": 12.9690, "longitude": 77.5910, "citizen_id": citizen1, "image_url": "", "days_ago": 6},
    {"description": "Multiple lamp posts are broken on the main road. Accidents happening at night.", "location_type": "Main Road", "latitude": 12.9740, "longitude": 77.5990, "citizen_id": citizen2, "image_url": "https://via.placeholder.com/400x300?text=Streetlight", "days_ago": 2},
    # Road damage
    {"description": "Road damage near the commercial area. Road is severely damaged and heavy vehicles are making it worse.", "location_type": "Commercial Area", "latitude": 12.9620, "longitude": 77.5820, "citizen_id": citizen3, "image_url": "", "days_ago": 7},
    {"description": "Road damage and road crack near hospital entrance. Emergency vehicles are having difficulty.", "location_type": "Hospital", "latitude": 12.9755, "longitude": 77.6005, "citizen_id": citizen1, "image_url": "https://via.placeholder.com/400x300?text=Road+Damage", "days_ago": 3},
    # Low priority
    {"description": "Small pothole in the general area. Not very dangerous but needs fixing.", "location_type": "General Area", "latitude": 12.9580, "longitude": 77.5780, "citizen_id": citizen2, "image_url": "", "days_ago": 10},
    {"description": "Minor water leakage from a pipe in the residential area. Pipe leak is small but ongoing.", "location_type": "Residential Area", "latitude": 12.9640, "longitude": 77.5860, "citizen_id": citizen3, "image_url": "", "days_ago": 8},
    {"description": "Garbage not collected in general area for two days.", "location_type": "General Area", "latitude": 12.9570, "longitude": 77.5770, "citizen_id": citizen1, "image_url": "", "days_ago": 9},
    {"description": "Drain slightly blocked near residential area. Water draining slowly.", "location_type": "Residential Area", "latitude": 12.9660, "longitude": 77.5880, "citizen_id": citizen2, "image_url": "", "days_ago": 11},
    {"description": "One streetlight not working in general area. Needs replacement.", "location_type": "General Area", "latitude": 12.9560, "longitude": 77.5760, "citizen_id": citizen3, "image_url": "", "days_ago": 12},
]

STATUS_CYCLE = ["AI Analyzed", "Department Assigned", "In Progress", "Resolved", "Submitted", "AI Analyzed", "In Progress"]

for i, seed in enumerate(SEED_DATA):
    description = seed["description"]
    location_type = seed["location_type"]
    latitude = seed["latitude"]
    longitude = seed["longitude"]
    citizen_id = seed["citizen_id"]
    image_url = seed["image_url"]
    has_image = bool(image_url)
    days_ago = seed.get("days_ago", 0)
    created_at = (datetime.now(timezone.utc) - timedelta(days=days_ago)).isoformat()

    ai = analyze_complaint(description, location_type)
    recent_count = complaints_col.count_documents({"citizen_id": citizen_id})
    trust = calculate_civictrust(description, has_image, latitude, longitude, citizen_id, recent_count)
    existing = list(complaints_col.find({"ai_category": ai["ai_category"]}, {"_id": 0}))
    dup = detect_duplicates({"description": description, "latitude": latitude, "longitude": longitude, "ai_category": ai["ai_category"]}, existing)
    recurrence_count = complaints_col.count_documents({"ai_category": ai["ai_category"], "location_type": location_type})
    scpi = calculate_scpi(description, ai["severity_score"], location_type, dup["duplicate_count"], recurrence_count)
    department = recommend_department(ai["ai_category"])

    complaint_id = "CP-" + str(uuid.uuid4())[:8].upper()
    status = STATUS_CYCLE[i % len(STATUS_CYCLE)]

    doc = {
        "complaint_id": complaint_id, "citizen_id": citizen_id,
        "description": description, "category": ai["ai_category"],
        "image_url": image_url, "latitude": latitude, "longitude": longitude,
        "location_type": location_type, "created_at": created_at,
        "ai_category": ai["ai_category"], "severity_score": ai["severity_score"],
        "ai_reasoning": ai["ai_reasoning"], "inference_type": ai["inference_type"],
        "civictrust_score": trust["civictrust_score"], "civictrust_status": trust["civictrust_status"],
        "civictrust_reason": trust["civictrust_reason"], "civictrust_flags": trust["civictrust_flags"],
        "is_duplicate": dup["is_duplicate"], "duplicate_count": dup["duplicate_count"],
        "similarity_score": dup["similarity_score"], "related_complaints": dup["related_complaints"],
        "scpi_score": scpi["scpi_score"], "priority": scpi["priority"],
        "scpi_factors": scpi["scpi_factors"], "scpi_explanation": scpi["scpi_explanation"],
        "department": department, "status": status,
    }
    complaints_col.insert_one(doc)
    print(f"  [{i+1:02d}] {complaint_id} | {ai['ai_category']:15s} | SCPI:{scpi['scpi_score']:5.1f} | {scpi['priority']:8s} | {department}")

print(f"\nSeeded {len(SEED_DATA)} complaints successfully.")
print("\nDemo credentials:")
print("  Citizen  -> citizen@demo.com  / demo1234")
print("  Officer  -> officer@demo.com  / demo1234")
