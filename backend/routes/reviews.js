import express from 'express';
import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Restaurant from '../models/Restaurant.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Fetch reviews for a specific restaurant
router.get('/:restaurantId', async (req, res) => {
  try {
    const { restaurantId } = req.params;
    if (!mongoose.isValidObjectId(restaurantId)) {
      return res.status(400).json({ success: false, message: 'Invalid Restaurant ID' });
    }

    const reviews = await Review.find({ restaurantId }).sort({ createdAt: -1 });
    res.json({ success: true, data: reviews });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add a review for a restaurant
router.post('/add', protect, async (req, res) => {
  try {
    const { restaurantId, rating, comment } = req.body;
    if (!restaurantId || !mongoose.isValidObjectId(restaurantId) || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Restaurant ID, rating, and comment are required' });
    }

    const numericRating = Number(rating);
    if (numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const review = new Review({
      restaurantId,
      userId: req.user._id,
      userName: req.user.name,
      rating: numericRating,
      comment: comment.trim()
    });

    await review.save();

    // Recalculate restaurant average rating
    const allReviews = await Review.find({ restaurantId });
    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    restaurant.rating = Number(avgRating.toFixed(1));
    await restaurant.save();

    res.json({ success: true, message: 'Review added successfully', review, newRating: restaurant.rating });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
