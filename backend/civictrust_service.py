# CivicTrust Service
# Measures how trustworthy/verifiable a complaint appears.
# CivicTrust != SCPI. A complaint can have high trust but low priority or vice versa.

def calculate_civictrust(description: str, has_image: bool, latitude, longitude, citizen_id: str, recent_count: int = 0) -> dict:
    score = 0
    flags = []
    reasons = []

    # Description quality
    if description and len(description.strip()) > 20:
        score += 35
        reasons.append("Complaint has a meaningful description.")
    elif description and len(description.strip()) > 5:
        score += 15
        flags.append("Short description")
    else:
        flags.append("Missing or very short description")

    # Image uploaded
    if has_image:
        score += 25
        reasons.append("Image evidence provided.")
    else:
        flags.append("No image uploaded")
        score += 5  # small base

    # Valid location
    if latitude is not None and longitude is not None:
        try:
            lat = float(latitude)
            lon = float(longitude)
            if -90 <= lat <= 90 and -180 <= lon <= 180:
                score += 25
                reasons.append("Valid GPS location provided.")
            else:
                flags.append("Invalid GPS coordinates")
        except (ValueError, TypeError):
            flags.append("Invalid GPS coordinates")
    else:
        flags.append("No location provided")
        score += 5

    # Suspicious repeated submissions
    if recent_count >= 5:
        score -= 20
        flags.append("Citizen submitted many complaints recently (possible spam)")
    elif recent_count >= 3:
        score -= 10
        flags.append("Multiple recent submissions by same citizen")
    else:
        score += 10
        reasons.append("No suspicious submission pattern detected.")

    score = max(0, min(100, score))

    if score >= 75:
        status = "Verified"
    elif score >= 45:
        status = "Needs Verification"
    else:
        status = "Suspicious"

    reason_text = " ".join(reasons) if reasons else "Insufficient information to fully verify complaint."

    return {
        "civictrust_score": score,
        "civictrust_status": status,
        "civictrust_reason": reason_text,
        "civictrust_flags": flags
    }
