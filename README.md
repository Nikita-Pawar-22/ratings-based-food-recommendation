# Ratings-Based Food Ordering Website

Personalized food-ordering web app with ratings-driven recommendations.

## Project Overview

This repository contains a full-stack food ordering website that lets users browse restaurants, view menus, place orders, and rate items after checkout. Ratings and order history are used to generate personalized dish/restaurant recommendations via collaborative filtering (SVD) using the Surprise library.

Key points:
- Frontend: responsive HTML/CSS/Bootstrap UI with jQuery for interactions and `localStorage` for temporary cart/login state.
- Backend: Node.js + Express.js API with MongoDB (via Mongoose) for users, orders, and ratings.
- Machine Learning: Python (Surprise) SVD collaborative-filtering model served from a Flask-based ML backend.

## Features

- Browse restaurants and dynamic menu pages
- Add items to cart, adjust quantities, and checkout
- Post-order rating of each ordered item
- Average restaurant rating display
- Personalized "Recommended for You" section on homepage
- Real-time signup/login (only logged-in users can place orders and rate)

## Tech Stack

- Frontend: HTML5, CSS3, Bootstrap, JavaScript, jQuery
- Backend: Node.js, Express.js, MongoDB, Mongoose
- ML Backend: Python, Flask, Surprise (SVD), pandas, numpy
- Tools: Postman / Thunder Client, VS Code, Git & GitHub

## Repo Structure (important files)

- `index.html`, `menu.html`, `cart.html`, etc. — frontend pages
- `css/styles.css` — frontend styles
- `js/main.js`, `js/rating-popup.js` — frontend scripts
- `foodie-backend/` — backend and ML scripts
  - `server.js` / `index.js` — Node/Express backend (APIs & auth)
  - `ratings.csv` — collected ratings dataset (used for ML)
  - `train_model.py` — script to train the recommendation model
  - `recommend.py` — ML server / recommendation endpoints (Flask)
  - `fetch_ratings.py` — utilities to export/transform ratings

## Getting Started — Local Setup

Prerequisites:
- Node.js (14+), npm
- Python 3.8+
- MongoDB (local or remote)

1) Clone the repo

```bash
git clone <your-repo-url>
cd food-recommendation
```

2) Run the Node.js backend

```bash
cd foodie-backend
npm install
# start the Node server (adjust command if package.json uses different script)
npm start
# or
node server.js
```

3) Frontend

Open the frontend pages (`index.html`, `menu.html`, etc.) in a browser, or serve the project from a static server.


4) Python ML backend

Create and activate a Python virtual environment, then install required packages.

From the project root (Windows examples):

```powershell
# go to the ML backend folder
cd foodie-backend

# create the venv
python -m venv venv

# PowerShell (activate)
venv\Scripts\Activate.ps1

# OR (Windows CMD)
venv\Scripts\activate.bat

# install dependencies from the provided requirements file
pip install -r requirements.txt
```

If you prefer installing packages individually, see `foodie-backend/requirements.txt` for the exact package list.

Train the model and start the ML server (adjust names if needed):

```bash
cd foodie-backend
python train_model.py
# start the Flask recommendation server (if `recommend.py` is the Flask app)
python recommend.py
```

The ML backend exposes recommendation endpoints that the Node.js server calls to fetch personalized suggestions.

## API Notes

The project uses RESTful APIs to exchange data between the frontend, the Node.js backend, and the Flask ML backend. Typical endpoints (check the backend files for exact routes):

- `POST /api/signup`, `POST /api/login` — authentication
- `GET /api/restaurants`, `GET /api/menu/:restaurantId` — listings
- `POST /api/orders` — place order
- `POST /api/ratings` — submit item ratings
- `GET /api/recommendations/:userId` — get personalized recommendations (proxied to ML backend)

Check the implementation in `foodie-backend` for concrete route names and payload formats.

## Training & Updating Recommendations

- Use `train_model.py` to retrain the collaborative filtering model when new ratings are available.
- The trained model is served by the Flask app (`recommend.py`), which returns top-N recommendations per user.

## Development Tips

- Use Postman or Thunder Client to test API endpoints.
- Keep `ratings.csv` up to date with user ratings before retraining.
- Ensure MongoDB is running and connection strings in the Node backend are configured correctly.
