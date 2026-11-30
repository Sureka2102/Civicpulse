from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os, uuid, bcrypt, jwt
from datetime import datetime, timezone, timedelta
from database import complaints_col, users_col
from ai_service import analyze_complaint
from civictrust_service import calculate_civictrust
from duplicate_service import detect_duplicates
from scpi_service import calculate_scpi
from routing_service import recommend_department

load_dotenv()
app = Flask(__name__)
CORS(app)

JWT_SECRET = os.getenv("JWT_SECRET", "civicpulse_secret_2024")


# ── Auth helpers ──────────────────────────────────────────────────────────────

def make_token(user_id: str, role: str) -> str:
    payload = {
        "sub": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm="HS256")


def decode_token(token: str):
    return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])


def get_current_user():
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return None
    try:
        return decode_token(auth.split(" ")[1])
    except Exception:
        return None


def require_auth(role=None):
    user = get_current_user()
    if not user:
        return None, jsonify({"error": "Unauthorized"}), 401
    if role and user.get("role") != role:
        return None, jsonify({"error": "Forbidden"}), 403
    return user, None, None


def serialize(doc):
    if doc is None:
        return None
    doc["_id"] = str(doc["_id"])
    return doc


# ── Auth routes ───────────────────────────────────────────────────────────────

@app.route("/api/register", methods=["POST"])
def register():
    data = request.json or {}
    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "citizen")

    if not name or not email or not password:
        return jsonify({"error": "Name, email and password are required"}), 400
    if role not in ("citizen", "officer"):
        role = "citizen"
    if users_col.find_one({"email": email}):
        return jsonify({"error": "Email already registered"}), 409

    pw_hash = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    user_id = str(uuid.uuid4())
    users_col.insert_one({"user_id": user_id, "name": name, "email": email, "password_hash": pw_hash, "role": role, "created_at": datetime.now(timezone.utc).isoformat()})
    return jsonify({"token": make_token(user_id, role), "user": {"user_id": user_id, "name": name, "email": email, "role": role}}), 201


@app.route("/api/login", methods=["POST"])
def login():
    data = request.json or {}
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    user = users_col.find_one({"email": email})
    if not user or not bcrypt.checkpw(password.encode(), user["password_hash"].encode()):
        return jsonify({"error": "Invalid credentials"}), 401
    return jsonify({"token": make_token(user["user_id"], user["role"]), "user": {"user_id": user["user_id"], "name": user["name"], "email": user["email"], "role": user["role"]}})


# ── Complaint routes ──────────────────────────────────────────────────────────

@app.route("/api/complaints", methods=["POST"])
def submit_complaint():
    user, err, code = require_auth()
    if err:
        return err, code

    data = request.json or {}
    description = data.get("description", "").strip()
    if not description:
        return jsonify({"error": "Description is required"}), 400

    location_type = data.get("location_type", "General Area")
    latitude = data.get("latitude")
    longitude = data.get("longitude")
    image_url = data.get("image_url", "")
    has_image = bool(image_url)

    # 1. AI Analysis
    ai = analyze_complaint(description, location_type)

    # 2. CivicTrust
    recent_count = complaints_col.count_documents({"citizen_id": user["sub"]})
    trust = calculate_civictrust(description, has_image, latitude, longitude, user["sub"], recent_count)

    # 3. Duplicate Detection
    existing = list(complaints_col.find({"ai_category": ai["ai_category"]}, {"_id": 0}))
    dup = detect_duplicates({"description": description, "latitude": latitude, "longitude": longitude, "ai_category": ai["ai_category"]}, existing)

    # 4. Recurrence count for this area/category
    recurrence_count = complaints_col.count_documents({"ai_category": ai["ai_category"], "location_type": location_type})

    # 5. SCPI
    scpi = calculate_scpi(description, ai["severity_score"], location_type, dup["duplicate_count"], recurrence_count)

    # 6. Department routing
    department = recommend_department(ai["ai_category"])

    complaint_id = "CP-" + str(uuid.uuid4())[:8].upper()
    doc = {
        "complaint_id": complaint_id,
        "citizen_id": user["sub"],
        "description": description,
        "category": data.get("category", ai["ai_category"]),
        "image_url": image_url,
        "latitude": latitude,
        "longitude": longitude,
        "location_type": location_type,
        "created_at": datetime.now(timezone.utc).isoformat(),
        # AI
        "ai_category": ai["ai_category"],
        "severity_score": ai["severity_score"],
        "ai_reasoning": ai["ai_reasoning"],
        "inference_type": ai["inference_type"],
        # CivicTrust
        "civictrust_score": trust["civictrust_score"],
        "civictrust_status": trust["civictrust_status"],
        "civictrust_reason": trust["civictrust_reason"],
        "civictrust_flags": trust["civictrust_flags"],
        # Duplicates
        "is_duplicate": dup["is_duplicate"],
        "duplicate_count": dup["duplicate_count"],
        "similarity_score": dup["similarity_score"],
        "related_complaints": dup["related_complaints"],
        # SCPI
        "scpi_score": scpi["scpi_score"],
        "priority": scpi["priority"],
        "scpi_factors": scpi["scpi_factors"],
        "scpi_explanation": scpi["scpi_explanation"],
        # Routing
        "department": department,
        "status": "AI Analyzed",
    }
    complaints_col.insert_one(doc)
    doc["_id"] = str(doc["_id"])
    return jsonify(doc), 201


@app.route("/api/complaints", methods=["GET"])
def get_complaints():
    user, err, code = require_auth()
    if err:
        return err, code

    query = {}
    if user["role"] == "citizen":
        query["citizen_id"] = user["sub"]

    # Filters (officer)
    for field in ["category", "priority", "department", "status", "ai_category"]:
        val = request.args.get(field)
        if val:
            query[field] = val

    docs = list(complaints_col.find(query, {"_id": 0}).sort("scpi_score", -1))
    return jsonify(docs)


@app.route("/api/complaints/<complaint_id>", methods=["GET"])
def get_complaint(complaint_id):
    user, err, code = require_auth()
    if err:
        return err, code
    doc = complaints_col.find_one({"complaint_id": complaint_id}, {"_id": 0})
    if not doc:
        return jsonify({"error": "Not found"}), 404
    if user["role"] == "citizen" and doc["citizen_id"] != user["sub"]:
        return jsonify({"error": "Forbidden"}), 403
    return jsonify(doc)


@app.route("/api/complaints/<complaint_id>", methods=["PUT"])
def update_complaint(complaint_id):
    user, err, code = require_auth(role="officer")
    if err:
        return err, code
    data = request.json or {}
    allowed = ["status", "department"]
    update = {k: v for k, v in data.items() if k in allowed}
    if not update:
        return jsonify({"error": "Nothing to update"}), 400
    complaints_col.update_one({"complaint_id": complaint_id}, {"$set": update})
    doc = complaints_col.find_one({"complaint_id": complaint_id}, {"_id": 0})
    return jsonify(doc)


# ── Dashboard ─────────────────────────────────────────────────────────────────

@app.route("/api/dashboard/stats", methods=["GET"])
def dashboard_stats():
    user, err, code = require_auth(role="officer")
    if err:
        return err, code

    total = complaints_col.count_documents({})
    critical = complaints_col.count_documents({"priority": "Critical"})
    high = complaints_col.count_documents({"priority": "High"})
    pending = complaints_col.count_documents({"status": {"$nin": ["Resolved", "Closed"]}})
    resolved = complaints_col.count_documents({"status": {"$in": ["Resolved", "Closed"]}})

    # Category breakdown
    pipeline = [{"$group": {"_id": "$ai_category", "count": {"$sum": 1}}}]
    by_category = [{"category": r["_id"], "count": r["count"]} for r in complaints_col.aggregate(pipeline)]

    # Priority breakdown
    pipeline2 = [{"$group": {"_id": "$priority", "count": {"$sum": 1}}}]
    by_priority = [{"priority": r["_id"], "count": r["count"]} for r in complaints_col.aggregate(pipeline2)]

    # Department breakdown
    pipeline3 = [{"$group": {"_id": "$department", "count": {"$sum": 1}}}]
    by_department = [{"department": r["_id"], "count": r["count"]} for r in complaints_col.aggregate(pipeline3)]

    # Status breakdown
    pipeline4 = [{"$group": {"_id": "$status", "count": {"$sum": 1}}}]
    by_status = [{"status": r["_id"], "count": r["count"]} for r in complaints_col.aggregate(pipeline4)]

    return jsonify({
        "total": total, "critical": critical, "high": high,
        "pending": pending, "resolved": resolved,
        "by_category": by_category, "by_priority": by_priority,
        "by_department": by_department, "by_status": by_status
    })


# ── Analyze endpoint (standalone) ─────────────────────────────────────────────

@app.route("/api/analyze", methods=["POST"])
def analyze():
    data = request.json or {}
    result = analyze_complaint(data.get("description", ""), data.get("location_type", "General Area"))
    return jsonify(result)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
