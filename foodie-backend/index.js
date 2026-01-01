const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
app.use(cors());
app.use(bodyParser.json());

mongoose.connect('mongodb://127.0.0.1:27017/foodieDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Schemas
const orderSchema = new mongoose.Schema({
  userId: String,
  restaurantName: String,
  items: Array,
  timestamp: Date
});

const ratingSchema = new mongoose.Schema({
  userId: String,
  restaurantName: String,
  menuItem: String,
  rating: Number,
  timestamp: Date
});

const Order = mongoose.model('Order', orderSchema);
const Rating = mongoose.model('Rating', ratingSchema);

// Routes
app.post('/api/orders', async (req, res) => {
  const order = new Order(req.body);
  await order.save();
  res.json({ message: 'Order saved!' });
});

app.post('/api/ratings', async (req, res) => {
  const rating = new Rating(req.body);
  await rating.save();
  res.json({ message: 'Rating saved!' });
});

app.get('/api/ratings', async (req, res) => {
  const ratings = await Rating.find({});
  res.json(ratings);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
