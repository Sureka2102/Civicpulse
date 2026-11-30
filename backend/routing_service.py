# Department Routing Service

ROUTING_MAP = {
    "Road Damage": "Roads Department",
    "Garbage": "Sanitation Department",
    "Water Leakage": "Water Supply Department",
    "Drainage": "Drainage Department",
    "Streetlight": "Electrical Department",
    "General": "Municipal Corporation",
}


def recommend_department(category: str) -> str:
    return ROUTING_MAP.get(category, "Municipal Corporation")
