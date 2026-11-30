"""
Seed script — populates civicpulse_db with departments and demo users.
Run from the backend/ directory:
    python seed_db.py
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

from app.database import SessionLocal, engine
from app.models.models import Base, Department, User, UserRole
from app.utils.auth import hash_password

Base.metadata.create_all(bind=engine)

DEPARTMENTS = [
    ("Roads and Transportation", "Manages road maintenance and transport infrastructure", "roads@civicpulse.gov"),
    ("Water Supply", "Manages water distribution and supply issues", "water@civicpulse.gov"),
    ("Electricity", "Manages electrical infrastructure and streetlights", "electricity@civicpulse.gov"),
    ("Sanitation", "Manages garbage collection and waste management", "sanitation@civicpulse.gov"),
    ("Public Health", "Manages public health and environmental hazards", "health@civicpulse.gov"),
    ("Street Lighting", "Manages street lighting and public illumination", "lighting@civicpulse.gov"),
    ("Parks and Environment", "Manages parks, green spaces, and drainage", "parks@civicpulse.gov"),
]

DEMO_USERS = [
    ("Aisha Rahman",    "citizen@demo.com",  "demo1234", "+60-12-345-6789", UserRole.citizen,     None),
    ("Officer Hafiz",   "officer@demo.com",  "demo1234", "+60-11-222-3333", UserRole.officer,     1),
    ("Rajan Kumar",     "worker@demo.com",   "demo1234", "+60-16-777-8888", UserRole.fieldworker, 1),
    ("Admin Siti",      "admin@demo.com",    "demo1234", "+60-3-8888-9999", UserRole.admin,       None),
]


def seed():
    db = SessionLocal()
    try:
        # Departments
        for name, desc, email in DEPARTMENTS:
            if not db.query(Department).filter(Department.department_name == name).first():
                db.add(Department(department_name=name, description=desc, contact_email=email))
        db.commit()
        print(f"✓ {len(DEPARTMENTS)} departments seeded")

        # Demo users
        count = 0
        for full_name, email, password, phone, role, dept_id in DEMO_USERS:
            if not db.query(User).filter(User.email == email).first():
                db.add(User(
                    full_name=full_name,
                    email=email,
                    hashed_password=hash_password(password),
                    phone_number=phone,
                    role=role,
                    department_id=dept_id,
                ))
                count += 1
        db.commit()
        print(f"✓ {count} demo users seeded")
        print("\nDemo credentials:")
        for _, email, password, _, role, _ in DEMO_USERS:
            print(f"  {role.value:12s}  {email}  /  {password}")

    finally:
        db.close()


if __name__ == "__main__":
    seed()
