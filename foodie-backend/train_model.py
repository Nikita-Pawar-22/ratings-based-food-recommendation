import pandas as pd
from surprise import SVD, Dataset, Reader, dump
from surprise.model_selection import train_test_split
from surprise import accuracy

# Load ratings data
df = pd.read_csv("ratings.csv")  # Ensure this file exists in the same folder

# Prepare the data for Surprise
reader = Reader(rating_scale=(1, 5))
data = Dataset.load_from_df(df[["userId", "menuItem", "rating"]], reader)

# Train-test split
trainset, testset = train_test_split(data, test_size=0.2, random_state=42)

# Train SVD model
model = SVD()
model.fit(trainset)

# Evaluate
predictions = model.test(testset)
rmse = accuracy.rmse(predictions)
print("Model trained. RMSE:", rmse)

# Save the model using Surprise's dump (compatible with recommend.py)
dump.dump("trained_model.pkl", algo=model)
print("✅ Model saved as trained_model.pkl")
