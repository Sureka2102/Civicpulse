# CivicTrust Service — Placeholder Assessment
# NOTE: This is a rule-based placeholder. A trained ML model will replace this in Phase 3.
# CivicTrust measures complaint VERIFIABILITY, not priority.
# It is INDEPENDENT of SCPI. A suspicious complaint is NOT automatically low priority.
# Only authorized officers can review and override the assessment.

from app.models.models import TrustStatus


DISCLAIMER = (
    "This CivicTrust assessment is a provisional rule-based placeholder. "
    "It is NOT produced by a trained AI/ML model. "
    "A 'Suspicious' or 'Needs Verification' status does NOT mean the complaint is fraudulent "
    "or will be rejected. It indicates signals that require officer review. "
    "CivicTrust and SCPI are fully independent scores."
)


def assess_civictrust(
    description: str,
    has_image: bool,
    latitude: float | None,
    longitude: float | None,
    recent_submission_count: int = 0,
) -> dict:
    score = 0.0
    flags = []
    reasons = []

    # Description quality
    desc_len = len(description.strip()) if description else 0
    if desc_len >= 50:
        score += 35
        reasons.append("Detailed description provided.")
    elif desc_len >= 20:
        score += 20
        flags.append("Short description — more detail would improve verification.")
    else:
        flags.append("Very short or missing description.")

    # Image evidence
    if has_image:
        score += 25
        reasons.append("Image evidence attached.")
    else:
        score += 5
        flags.append("No image uploaded — image evidence improves trust score.")

    # GPS coordinates
    if latitude is not None and longitude is not None:
        try:
            lat, lon = float(latitude), float(longitude)
            if -90 <= lat <= 90 and -180 <= lon <= 180:
                score += 25
                reasons.append("Valid GPS coordinates provided.")
            else:
                flags.append("GPS coordinates out of valid range.")
        except (ValueError, TypeError):
            flags.append("Invalid GPS coordinate format.")
    else:
        score += 5
        flags.append("No GPS location provided.")

    # Submission pattern
    if recent_submission_count >= 10:
        score -= 20
        flags.append("High submission volume from this citizen — possible spam pattern.")
    elif recent_submission_count >= 5:
        score -= 10
        flags.append("Multiple recent submissions — officer review recommended.")
    else:
        score += 10
        reasons.append("Normal submission pattern detected.")

    score = round(max(0.0, min(100.0, score)), 1)

    if score >= 75:
        trust_status = TrustStatus.verified
    elif score >= 45:
        trust_status = TrustStatus.needs_verification
    else:
        trust_status = TrustStatus.suspicious

    return {
        "trust_status": trust_status,
        "score": score,
        "flags": flags,
        "reasoning": " ".join(reasons) if reasons else "Insufficient signals for full verification.",
        "disclaimer": DISCLAIMER,
    }
