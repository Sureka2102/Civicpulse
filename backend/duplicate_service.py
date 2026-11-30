# Duplicate Detection Service
# Uses TF-IDF cosine similarity + location proximity
# Duplicates are NOT deleted - they increase public impact signal for SCPI

import math
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

SIMILARITY_THRESHOLD = 0.45
LOCATION_RADIUS_KM = 0.5  # 500 meters


def _haversine_km(lat1, lon1, lat2, lon2):
    R = 6371
    try:
        lat1, lon1, lat2, lon2 = map(float, [lat1, lon1, lat2, lon2])
        dlat = math.radians(lat2 - lat1)
        dlon = math.radians(lon2 - lon1)
        a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
        return R * 2 * math.asin(math.sqrt(a))
    except Exception:
        return 999


def detect_duplicates(new_complaint: dict, existing_complaints: list) -> dict:
    if not existing_complaints:
        return {"is_duplicate": False, "duplicate_count": 0, "similarity_score": 0.0, "related_complaints": []}

    new_desc = new_complaint.get("description", "")
    new_lat = new_complaint.get("latitude")
    new_lon = new_complaint.get("longitude")
    new_cat = new_complaint.get("ai_category", "")

    related = []

    for comp in existing_complaints:
        existing_desc = comp.get("description", "")
        existing_lat = comp.get("latitude")
        existing_lon = comp.get("longitude")
        existing_cat = comp.get("ai_category", "")

        # Text similarity
        text_sim = 0.0
        try:
            if new_desc.strip() and existing_desc.strip():
                vec = TfidfVectorizer().fit_transform([new_desc, existing_desc])
                text_sim = float(cosine_similarity(vec[0], vec[1])[0][0])
        except Exception:
            text_sim = 0.0

        # Location proximity
        dist_km = _haversine_km(new_lat, new_lon, existing_lat, existing_lon)
        location_match = dist_km <= LOCATION_RADIUS_KM

        # Category match
        category_match = (new_cat == existing_cat) and new_cat != "General"

        # Combined score
        combined = text_sim
        if location_match:
            combined += 0.3
        if category_match:
            combined += 0.2
        combined = min(1.0, combined)

        if combined >= SIMILARITY_THRESHOLD:
            related.append({
                "complaint_id": comp.get("complaint_id"),
                "description": existing_desc[:100],
                "similarity_score": round(combined * 100, 1),
                "distance_km": round(dist_km, 3)
            })

    related.sort(key=lambda x: x["similarity_score"], reverse=True)
    is_duplicate = len(related) > 0
    top_similarity = related[0]["similarity_score"] if related else 0.0

    return {
        "is_duplicate": is_duplicate,
        "duplicate_count": len(related),
        "similarity_score": top_similarity,
        "related_complaints": related[:5]
    }
