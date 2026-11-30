import pymongo
c = pymongo.MongoClient("mongodb://localhost:27017")
db = c["civicpulse_db"]

print("=== USERS ===")
for u in db["users"].find({}, {"full_name": 1, "email": 1, "role": 1}):
    print(str(u["_id"]) + " | " + u["role"] + " | " + u["email"])

print("\n=== ASSIGNMENTS ===")
assignments = list(db["complaint_assignments"].find())
if not assignments:
    print("NO ASSIGNMENTS FOUND")
else:
    for a in assignments:
        print(a)

print("\n=== COMPLAINTS ===")
for comp in db["complaints"].find({}, {"complaint_title": 1, "status": 1, "citizen_id": 1}):
    print(str(comp["_id"]) + " | " + comp.get("status","?") + " | " + comp.get("complaint_title","?"))

c.close()
