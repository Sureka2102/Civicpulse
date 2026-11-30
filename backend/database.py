from pymongo import MongoClient
from dotenv import load_dotenv
import os

load_dotenv()

client = MongoClient(os.getenv("MONGO_URI", "mongodb://localhost:27017/civicpulse"))
db = client["civicpulse"]

users_col = db["users"]
complaints_col = db["complaints"]

# Indexes
users_col.create_index("email", unique=True)
complaints_col.create_index("complaint_id", unique=True)
complaints_col.create_index([("latitude", 1), ("longitude", 1)])
