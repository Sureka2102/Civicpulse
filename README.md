# CivicPulse AI

**An AI-Driven Smart Civic Priority Index and Trust Framework for Multi-Department Municipal Complaint Management**

---

## Problem Statement

Municipal corporations receive hundreds of complaints daily across departments. There is no intelligent system to:
- Automatically categorize complaints
- Prioritize them based on urgency and public impact
- Detect duplicate reports from multiple citizens
- Measure complaint trustworthiness
- Route complaints to the correct department

---

## Proposed Solution

CivicPulse AI is a web application that:
1. Accepts citizen complaints with description, location, and optional image
2. Runs **AI prototype inference** to detect category and severity
3. Calculates a **CivicTrust Score** — how verifiable the complaint is
4. Detects **duplicate complaints** using TF-IDF cosine similarity + location proximity
5. Calculates **SCPI (Smart Civic Priority Index)** — how urgently the municipality should act
6. Routes the complaint to the correct department automatically
7. Shows everything in an officer dashboard sorted by priority

---

## Key Concepts

### CivicTrust Score (0–100)
> "Can we trust/verify this complaint?"

Measures complaint credibility based on description quality, image evidence, valid GPS location, and submission patterns.

- 75–100 → Verified
- 45–74 → Needs Verification
- 0–44 → Suspicious

**CivicTrust does NOT determine priority. A complaint can have high trust but low SCPI, or low trust but high SCPI.**

### SCPI – Smart Civic Priority Index (0–100)
> "How urgently should the municipality act?"

Calculated from 6 weighted factors:

| Factor | Weight | Description |
|---|---|---|
| Severity | 25% | How serious is the issue |
| Urgency | 20% | Emergency/danger keywords |
| Public Impact | 20% | How many people affected |
| Location Criticality | 15% | School/Hospital = higher |
| Recurrence | 10% | Repeated issues in same area |
| Duplicate Density | 10% | More citizens reporting = higher signal |

**Formula:**
```
SCPI = (Severity×0.25 + Urgency×0.20 + PublicImpact×0.20 + LocationCriticality×0.15 + Recurrence×0.10 + DuplicateDensity×0.10) × 10
```

Priority levels:
- 80–100 → Critical
- 60–79 → High
- 40–59 → Medium
- 0–39 → Low

### Duplicate Detection
Duplicates are **NOT deleted**. More citizens reporting the same issue increases `duplicate_density`, which raises SCPI — correctly signaling higher public demand.

---

## Features

- Citizen registration/login
- Submit complaint with description, location type, GPS coordinates, image URL
- Automatic AI analysis (rule-based prototype inference)
- CivicTrust score calculation
- Duplicate detection (TF-IDF + location proximity)
- SCPI calculation with explainability
- Department routing
- Officer dashboard with stats and charts
- Complaint list with filters (category, priority, department, status)
- Complaint detail page with all AI analysis
- Status update by officer
- Map view with color-coded priority markers

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS, Axios, React Router |
| Charts | Recharts |
| Map | Leaflet + OpenStreetMap |
| Backend | Python, Flask, Flask-CORS |
| Database | MongoDB (PyMongo) |
| Auth | JWT (PyJWT) + bcrypt |
| AI | Rule-based keyword inference (prototype) |
| Similarity | TF-IDF + Cosine Similarity (scikit-learn) |

---

## Project Structure

```
civicpulse-ai/
├── backend/
│   ├── app.py                  # Flask API routes
│   ├── database.py             # MongoDB connection
│   ├── ai_service.py           # Keyword-based AI inference
│   ├── civictrust_service.py   # CivicTrust score calculation
│   ├── duplicate_service.py    # TF-IDF duplicate detection
│   ├── scpi_service.py         # SCPI calculation + explainability
│   ├── routing_service.py      # Department routing
│   ├── seed.py                 # Demo data generator
│   ├── requirements.txt
│   └── .env
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── CitizenDashboard.jsx
│       │   ├── SubmitComplaint.jsx
│       │   ├── ComplaintDetail.jsx
│       │   ├── OfficerDashboard.jsx
│       │   ├── AllComplaints.jsx
│       │   └── MapView.jsx
│       ├── components/
│       │   ├── Layout.jsx
│       │   ├── Sidebar.jsx
│       │   └── Badges.jsx
│       ├── services/
│       │   ├── api.js
│       │   └── AuthContext.jsx
│       ├── App.jsx
│       └── main.jsx
└── README.md
```

---

## Installation & Setup

### Prerequisites
- Python 3.10+
- Node.js 18+
- MongoDB running locally on port 27017

### 1. Start MongoDB
Make sure MongoDB is running:
```bash
mongod
```
Or use MongoDB Compass to start the local server.

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python seed.py        # Populate demo data
python app.py         # Start Flask on port 5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev           # Start Vite on port 3000
```

### 4. Open the App
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Citizen | citizen@demo.com | demo1234 |
| Officer | officer@demo.com | demo1234 |

---

## Demo Flow (Main Presentation)

1. Login as **citizen@demo.com**
2. Click **Submit Complaint**
3. Enter: *"Large pothole near a school. Several vehicles have almost met with accidents."*
4. Select Location Type: **School**
5. Enter coordinates: Lat `12.9716`, Lon `77.5946`
6. Click **Submit Complaint**
7. System shows:
   - AI Category: Road Damage, Severity: 9/10
   - CivicTrust: 75+ (Verified)
   - Duplicate Count: 3 similar complaints found
   - SCPI: 80+ (Critical)
   - Department: Roads Department
8. Login as **officer@demo.com**
9. See the complaint at the **top of the priority queue**
10. Click complaint → view full AI analysis, SCPI breakdown, explainability
11. Update status to **In Progress**
12. Check **Map View** to see all complaint locations

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/register | Register user |
| POST | /api/login | Login |
| POST | /api/complaints | Submit complaint (runs full AI pipeline) |
| GET | /api/complaints | Get complaints (filtered) |
| GET | /api/complaints/:id | Get single complaint |
| PUT | /api/complaints/:id | Update status (officer) |
| GET | /api/dashboard/stats | Dashboard statistics |
| POST | /api/analyze | Standalone AI analysis |

---

## Future Enhancements

- YOLOv8 for image-based damage detection
- BERT / Sentence Transformers for semantic similarity
- Real-time notifications
- Mobile app (React Native)
- Predictive maintenance using historical data
- Multi-language support
