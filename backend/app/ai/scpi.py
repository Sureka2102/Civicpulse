# SCPI — Smart Civic Priority Index
# NOTE: Provisional rule-based calculation. Not a trained ML model.
# SCPI measures complaint URGENCY/PRIORITY, independent of CivicTrust.
# Formula: SCPI = 100 × (wS×S + wU×U + wI×I + wL×L + wR×R + wD×D)
# All factor values: 0.0–1.0 | All weights: non-negative, sum = 1.0

DISCLAIMER = (
    "This SCPI score is a provisional rule-based calculation. "
    "It is NOT produced by a trained AI/ML model. "
    "SCPI and CivicTrust are fully independent — trust status does NOT affect SCPI. "
    "Scores will be recalibrated when the ML model is integrated in Phase 3."
)

# Configurable weights (must sum to 1.0)
DEFAULT_WEIGHTS = {
    "severity": 0.25,
    "urgency": 0.20,
    "public_impact": 0.20,
    "location_criticality": 0.15,
    "recurrence": 0.10,
    "duplicate_density": 0.10,
}

LOCATION_CRITICALITY_MAP = {
    "school": 1.0,
    "hospital": 1.0,
    "main road": 0.9,
    "bus stand": 0.9,
    "commercial": 0.7,
    "residential": 0.6,
    "general": 0.4,
}

URGENCY_KEYWORDS = [
    "accident", "dangerous", "emergency", "injury", "injured",
    "urgent", "immediate", "fatal", "blocked", "overflow", "collapse"
]

PUBLIC_IMPACT_KEYWORDS = [
    "school", "hospital", "bus stand", "main road", "market",
    "children", "elderly", "public", "everyone", "vehicles", "traffic", "community"
]

SEVERITY_HIGH = ["accident", "dangerous", "emergency", "injury", "fatal", "critical", "collapse"]
SEVERITY_MED = ["blocked", "overflow", "hospital", "school", "bus stand", "main road", "children"]


def calculate_scpi(
    description: str,
    category: str,
    location_address: str | None,
    recurrence_count: int = 0,
    duplicate_count: int = 0,
    weights: dict | None = None,
) -> dict:
    w = weights or DEFAULT_WEIGHTS
    assert abs(sum(w.values()) - 1.0) < 0.01, "Weights must sum to 1.0"

    text = (description or "").lower()
    location = (location_address or "").lower()

    # 1. Severity (0–1)
    if any(kw in text for kw in SEVERITY_HIGH):
        severity = 0.9
    elif any(kw in text for kw in SEVERITY_MED):
        severity = 0.7
    else:
        severity = 0.5

    # 2. Urgency (0–1)
    urgency_hits = sum(1 for kw in URGENCY_KEYWORDS if kw in text)
    urgency = min(1.0, 0.3 + urgency_hits * 0.15)

    # 3. Public Impact (0–1)
    impact_hits = sum(1 for kw in PUBLIC_IMPACT_KEYWORDS if kw in text + location)
    public_impact = min(1.0, 0.3 + impact_hits * 0.15)

    # 4. Location Criticality (0–1)
    location_criticality = 0.4
    for loc_key, val in LOCATION_CRITICALITY_MAP.items():
        if loc_key in location or loc_key in text:
            location_criticality = val
            break

    # 5. Recurrence (0–1)
    recurrence = min(1.0, recurrence_count * 0.2)

    # 6. Duplicate Density (0–1)
    duplicate_density = min(1.0, duplicate_count * 0.2)

    factors = {
        "severity": round(severity, 3),
        "urgency": round(urgency, 3),
        "public_impact": round(public_impact, 3),
        "location_criticality": round(location_criticality, 3),
        "recurrence": round(recurrence, 3),
        "duplicate_density": round(duplicate_density, 3),
    }

    raw = sum(factors[k] * w[k] for k in factors)
    scpi_score = round(raw * 100, 1)

    if scpi_score >= 80:
        priority = "Critical"
    elif scpi_score >= 60:
        priority = "High"
    elif scpi_score >= 40:
        priority = "Medium"
    else:
        priority = "Low"

    explanation = []
    if severity >= 0.8:
        explanation.append("High severity keywords detected in description.")
    if urgency >= 0.7:
        explanation.append("Complaint contains urgent/emergency language.")
    if public_impact >= 0.7:
        explanation.append("Issue likely affects a large number of people.")
    if location_criticality >= 0.9:
        explanation.append("Located near a critical public area.")
    if duplicate_count >= 2:
        explanation.append(f"{duplicate_count} similar complaints reported — high public signal.")
    if recurrence_count >= 2:
        explanation.append("Recurring issue in this area.")
    if not explanation:
        explanation.append("Standard priority based on complaint details.")

    return {
        "scpi_score": scpi_score,
        "priority": priority,
        "factors": factors,
        "weights": w,
        "explanation": explanation,
        "disclaimer": DISCLAIMER,
    }
