# SCPI - Smart Civic Priority Index
# Measures how urgently the municipality should act on a complaint.
# SCPI != CivicTrust. These are independent scores.
#
# Formula:
# SCPI = Severity(0.25) + Urgency(0.20) + PublicImpact(0.20)
#       + LocationCriticality(0.15) + Recurrence(0.10) + DuplicateDensity(0.10)
# All factors normalized 0-10, final score scaled to 0-100.

LOCATION_CRITICALITY_MAP = {
    "School": 10,
    "Hospital": 10,
    "Main Road": 9,
    "Bus Stand": 9,
    "Commercial Area": 7,
    "Residential Area": 6,
    "General Area": 4,
}

URGENCY_KEYWORDS = ["accident", "dangerous", "emergency", "injury", "injured", "urgent", "immediate", "fatal", "blocked", "overflow"]
PUBLIC_IMPACT_KEYWORDS = ["school", "hospital", "bus stand", "main road", "market", "children", "elderly", "public", "everyone", "vehicles", "traffic"]


def calculate_scpi(description: str, severity_score: float, location_type: str,
                   duplicate_count: int, recurrence_count: int = 0) -> dict:
    text = description.lower()

    # 1. Severity (from AI service, already 0-10)
    severity = min(10, max(0, severity_score))

    # 2. Urgency (0-10) based on keywords
    urgency_hits = sum(1 for kw in URGENCY_KEYWORDS if kw in text)
    urgency = min(10, 3 + urgency_hits * 1.5)

    # 3. Public Impact (0-10)
    impact_hits = sum(1 for kw in PUBLIC_IMPACT_KEYWORDS if kw in text)
    public_impact = min(10, 3 + impact_hits * 1.5)
    if location_type in ["School", "Hospital", "Main Road", "Bus Stand"]:
        public_impact = min(10, public_impact + 2)

    # 4. Location Criticality (0-10)
    location_criticality = LOCATION_CRITICALITY_MAP.get(location_type, 4)

    # 5. Recurrence (0-10) - how many times this area had similar issues
    recurrence = min(10, recurrence_count * 2)

    # 6. Duplicate Density (0-10) - more reports = higher public signal
    duplicate_density = min(10, duplicate_count * 2)

    # Weighted SCPI
    raw_scpi = (
        severity * 0.25 +
        urgency * 0.20 +
        public_impact * 0.20 +
        location_criticality * 0.15 +
        recurrence * 0.10 +
        duplicate_density * 0.10
    )

    scpi_score = round(raw_scpi * 10, 1)  # scale to 0-100

    if scpi_score >= 80:
        priority = "Critical"
    elif scpi_score >= 60:
        priority = "High"
    elif scpi_score >= 40:
        priority = "Medium"
    else:
        priority = "Low"

    # Explainability
    explanation_points = []
    if severity >= 8:
        explanation_points.append("High severity level detected in complaint.")
    if urgency >= 7:
        explanation_points.append("Complaint contains urgent/emergency keywords.")
    if public_impact >= 7:
        explanation_points.append("Issue affects a large number of people.")
    if location_criticality >= 9:
        explanation_points.append(f"Located near a critical area ({location_type}).")
    if duplicate_count >= 2:
        explanation_points.append(f"{duplicate_count} other citizens reported the same issue.")
    if recurrence_count >= 2:
        explanation_points.append("This area has recurring complaints of the same type.")
    if not explanation_points:
        explanation_points.append("Standard priority based on complaint details.")

    return {
        "scpi_score": scpi_score,
        "priority": priority,
        "scpi_factors": {
            "severity": round(severity, 1),
            "urgency": round(urgency, 1),
            "public_impact": round(public_impact, 1),
            "location_criticality": round(location_criticality, 1),
            "recurrence": round(recurrence, 1),
            "duplicate_density": round(duplicate_density, 1),
        },
        "scpi_explanation": explanation_points
    }
