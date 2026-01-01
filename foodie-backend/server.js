const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const cors = require("cors");
const bodyParser = require("body-parser");
const { exec } = require("child_process"); 

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect("mongodb://localhost:27017/foodie", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log("MongoDB connection error:", err));

/* ------------------ SCHEMAS ------------------ */
// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
});
const User = mongoose.model("User", userSchema);

// Order Schema
const orderSchema = new mongoose.Schema({
  userId: String,
  restaurantName: String,
  items: Array,
  timestamp: Date
});
const Order = mongoose.model("Order", orderSchema);

// Rating Schema
const ratingSchema = new mongoose.Schema({
  userId: String,
  restaurantName: String,
  menuItem: String,
  rating: Number,
  timestamp: Date
});
const Rating = mongoose.model("Rating", ratingSchema);

/* ------------------ AUTH ROUTES ------------------ */

// Signup
app.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: "User created successfully!" });
  } catch (err) {
    res.status(400).json({ error: "Email already exists" });
  }
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ error: "Incorrect password" });

    res.json({ message: "Login successful", userId: user._id });
  } catch (err) {
    res.status(500).json({ error: "Login failed" });
  }
});

/* ------------------ ORDER & RATING ROUTES ------------------ */

// Save order
app.post('/api/orders', async (req, res) => {
  try {
    const order = new Order(req.body);
    await order.save();
    res.json({ message: 'Order saved!' });
  } catch (err) {
    res.status(500).json({ error: "Failed to save order" });
  }
});

// Save rating
app.post('/api/ratings', async (req, res) => {
  try {
    const rating = new Rating(req.body);
    await rating.save();
    res.json({ message: 'Rating saved!' });
  } catch (err) {
    res.status(500).json({ error: "Failed to save rating" });
  }
});

// Get all ratings
app.get('/api/ratings', async (req, res) => {
  try {
    const ratings = await Rating.find({});
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch ratings" });
  }
});

/* ------------------ ML RECOMMENDATION ROUTE ------------------ */

app.get("/api/recommendations/:userId", (req, res) => {
  const userId = req.params.userId;
  const pythonCommand = `python3 recommend.py ${userId}`; 

  exec(pythonCommand, (error, stdout, stderr) => {
    if (error) {
      console.error(`Python error: ${error}`);
      return res.status(500).json({ error: "Failed to generate recommendations" });
    }

    try {
      const recommendations = JSON.parse(stdout);
      res.json(recommendations);
    } catch (err) {
      console.error("JSON parse error:", err);
      res.status(500).json({ error: "Invalid recommendation format" });
    }
  });
});

/* ------------------ START SERVER ------------------ */
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
