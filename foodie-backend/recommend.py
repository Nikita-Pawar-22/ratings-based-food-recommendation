from flask import Flask, request, jsonify
import pandas as pd
from surprise import Dataset, Reader, SVD, dump
import os

app = Flask(__name__)

# Global variables
model_path = "trained_model.pkl"
ratings_path = "ratings.csv"

# Load ratings and model
df = pd.read_csv(ratings_path)
_, model = dump.load(model_path)
all_items = df['menuItem'].unique()

@app.route('/recommend', methods=['GET'])
def recommend():
    user_id = request.args.get('userId')
    if not user_id:
        return jsonify({"error": "Missing userId parameter"}), 400

    # Get items already rated by the user
    rated_items = df[df['userId'] == user_id]['menuItem'].unique()
    unrated_items = [item for item in all_items if item not in rated_items]

    # Predict ratings for unrated items
    predictions = [
        (item, model.predict(uid=user_id, iid=item).est)
        for item in unrated_items
    ]

    # Sort and return top 5 recommendations
    top_items = sorted(predictions, key=lambda x: x[1], reverse=True)[:5]
    return jsonify([
        {"menuItem": item, "predictedRating": round(score, 2)}
        for item, score in top_items
    ])

@app.route('/rate', methods=['POST'])
def rate():
    data = request.get_json()
    user_id = data.get("userId")
    menu_item = data.get("menuItem")
    rating = data.get("rating")

    if not all([user_id, menu_item, rating]):
        return jsonify({"error": "Missing required fields"}), 400

    # Append the new rating to the CSV
    new_row = pd.DataFrame([{
        "userId": user_id,
        "menuItem": menu_item,
        "rating": float(rating)
    }])
    new_row.to_csv(ratings_path, mode='a', header=False, index=False)

    # Reload the updated data
    global df, all_items, model
    df = pd.read_csv(ratings_path)
    all_items = df['menuItem'].unique()

    # Retrain model
    reader = Reader(rating_scale=(1, 5))
    data = Dataset.load_from_df(df[['userId', 'menuItem', 'rating']], reader)
    trainset = data.build_full_trainset()
    model = SVD()
    model.fit(trainset)
    dump.dump(model_path, algo=model)

    return jsonify({"message": "Rating submitted and model updated"}), 200

if __name__ == "__main__":
    app.run(port=5001)
