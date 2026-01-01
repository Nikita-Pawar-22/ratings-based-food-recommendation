import pymongo
import pandas as pd

# Connect to MongoDB
client = pymongo.MongoClient("mongodb://localhost:27017/")
db = client["foodie"]
collection = db["ratings"]

# Fetch all ratings
data = list(collection.find({}))

# Convert to DataFrame
df = pd.DataFrame(data)

# Keep only necessary columns and drop MongoDB ID
df = df[["userId", "restaurantName", "menuItem", "rating", "timestamp"]]

# Save to CSV
df.to_csv("ratings.csv", index=False)
print("ratings.csv generated!")
