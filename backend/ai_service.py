# AI Service - Prototype / Demo Inference (Rule-based)
# NOTE: This is a keyword-based prototype. Not a trained ML model.

CATEGORY_KEYWORDS = {
    "Road Damage": ["pothole", "road damage", "road broken", "road crack", "broken road", "damaged road", "road hole"],
    "Garbage": ["garbage", "waste", "trash", "rubbish", "litter", "dump", "filth", "dirty", "overflowing bin"],
    "Water Leakage": ["water leak", "pipe leak", "leakage", "water pipe", "burst pipe", "water overflow", "pipeline broken"],
    "Drainage": ["drain", "drainage", "sewage", "sewer", "blocked drain", "waterlogging", "flooding", "stagnant water"],
    "Streetlight": ["streetlight", "street light", "lamp", "light not working", "no light", "dark road", "broken light", "lamp post"],
}

SEVERITY_HIGH_KEYWORDS = ["accident", "dangerous", "emergency", "injury", "injured", "death", "fatal", "critical", "urgent", "immediate"]
SEVERITY_MED_KEYWORDS = ["blocked", "overflow", "hospital", "school", "bus stand", "main road", "children", "elderly"]
SEVERITY_LOW_KEYWORDS = ["minor", "small", "little", "slight"]

LOCATION_SEVERITY_BOOST = {
    "school": 2,
    "hospital": 2,
    "main road": 1.5,
    "bus stand": 1,
}


def analyze_complaint(description: str, location_type: str = "General Area") -> dict:
    text = description.lower()

    # Detect category
    detected_category = "General"
    for category, keywords in CATEGORY_KEYWORDS.items():
        if any(kw in text for kw in keywords):
            detected_category = category
            break

    # Calculate severity 0-10
    severity = 5  # default

    if any(kw in text for kw in SEVERITY_HIGH_KEYWORDS):
        severity = 9
    elif any(kw in text for kw in SEVERITY_MED_KEYWORDS):
        severity = 7
    elif any(kw in text for kw in SEVERITY_LOW_KEYWORDS):
        severity = 3

    # Location boost
    loc_lower = location_type.lower()
    for loc_key, boost in LOCATION_SEVERITY_BOOST.items():
        if loc_key in loc_lower:
            severity = min(10, severity + boost)
            break

    severity = round(min(10, max(1, severity)), 1)

    # Build reasoning
    reasons = []
    if any(kw in text for kw in SEVERITY_HIGH_KEYWORDS):
        reasons.append("Description contains high-severity keywords (accident/emergency/injury).")
    if any(kw in text for kw in SEVERITY_MED_KEYWORDS):
        reasons.append("Issue is near a critical location or affects many people.")
    if location_type in ["School", "Hospital", "Main Road"]:
        reasons.append(f"Located near a {location_type}, increasing severity.")
    if not reasons:
        reasons.append("Standard severity based on complaint description.")

    return {
        "ai_category": detected_category,
        "severity_score": severity,
        "ai_reasoning": " ".join(reasons),
        "inference_type": "Rule-based Prototype (Demo Inference - Not a trained model)"
    }
