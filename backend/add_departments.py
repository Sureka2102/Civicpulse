import pymongo
from datetime import datetime

c = pymongo.MongoClient("mongodb://localhost:27017")
db = c["civicpulse_db"]
now = datetime.utcnow()

depts = [
    {"department_name": "Roads & Infrastructure", "description": "Road repairs, potholes, bridges", "contact_email": "roads@civic.gov", "created_at": now, "updated_at": now},
    {"department_name": "Water Supply", "description": "Water pipelines and supply issues", "contact_email": "water@civic.gov", "created_at": now, "updated_at": now},
    {"department_name": "Sanitation & Garbage", "description": "Garbage collection and sanitation", "contact_email": "sanitation@civic.gov", "created_at": now, "updated_at": now},
    {"department_name": "Drainage & Sewage", "description": "Drainage systems and sewage", "contact_email": "drainage@civic.gov", "created_at": now, "updated_at": now},
    {"department_name": "Streetlights & Electrical", "description": "Public lighting and electrical", "contact_email": "lights@civic.gov", "created_at": now, "updated_at": now},
    {"department_name": "Public Health", "description": "Public health and hygiene issues", "contact_email": "health@civic.gov", "created_at": now, "updated_at": now},
]

db["departments"].delete_many({})
result = db["departments"].insert_many(depts)
print(str(len(result.inserted_ids)) + " departments created:")
for d in depts:
    print("  - " + d["department_name"])

c.close()
