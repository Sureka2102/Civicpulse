import pymongo
from datetime import datetime
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
c = pymongo.MongoClient("mongodb://localhost:27017")
db = c["civicpulse_db"]
now = datetime.utcnow()

default_users = [
    {"full_name": "Admin User",      "email": "admin@civicpulse.com",   "password": "admin123",   "role": "admin"},
    {"full_name": "Officer Ramesh",  "email": "officer@civicpulse.com", "password": "officer123", "role": "officer"},
    {"full_name": "Kumar Fieldwork", "email": "worker@civicpulse.com",  "password": "worker123",  "role": "fieldworker"},
    {"full_name": "Rahul Citizen",   "email": "citizen@civicpulse.com", "password": "citizen123", "role": "citizen"},
]

created = 0
skipped = 0
for u in default_users:
    if db["users"].find_one({"email": u["email"]}):
        print("SKIP (already exists): " + u["email"])
        skipped += 1
        continue
    db["users"].insert_one({
        "full_name": u["full_name"],
        "email": u["email"],
        "hashed_password": pwd_context.hash(u["password"]),
        "phone_number": None,
        "role": u["role"],
        "department_id": None,
        "is_active": True,
        "created_at": now,
        "updated_at": now,
    })
    print("CREATED: " + u["email"] + " / " + u["password"] + " (" + u["role"] + ")")
    created += 1

print("\n" + str(created) + " created, " + str(skipped) + " skipped.")
print("\n========== LOGIN CREDENTIALS ==========")
print("Admin       : admin@civicpulse.com    / admin123")
print("Officer     : officer@civicpulse.com  / officer123")
print("Field Worker: worker@civicpulse.com   / worker123")
print("Citizen     : citizen@civicpulse.com  / citizen123")
print("========================================")
c.close()
