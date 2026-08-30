import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import Restaurant from '../models/Restaurant.js';
import foodModel from '../models/foodModel.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
  destination: 'uploads',
  filename: (req, file, cb) => {
    return cb(null, `${Date.now()}${file.originalname}`);
  },
});

const upload = multer({ storage: storage });

// Helper to auto-sync sample restaurants from foodModel if DB has no restaurant documents
const ensureSampleRestaurants = async () => {
  const count = await Restaurant.countDocuments({});
  if (count === 0) {
    const foods = await foodModel.find({});
    const map = new Map();
    foods.forEach((f) => {
      const name = f.restaurantName || 'Global Restaurant';
      if (!map.has(name)) {
        map.set(name, {
          name,
          cuisine: f.category || 'Multi-Cuisine',
          deliveryTime: f.prepTime || '20-30 min',
          image: f.image || 'food.jfif',
          tags: [f.category || 'Food'],
          rating: f.rating || 4.5,
          isApproved: true,
          isRejected: false,
        });
      }
    });
    if (map.size > 0) {
      await Restaurant.insertMany(Array.from(map.values()));
    }
  }
};

const getBaseUrl = (req) => `${req.protocol}://${req.get('host')}`;

const formatRestaurantWithUrl = (req, restDoc) => {
  if (!restDoc) return null;
  const obj = restDoc.toObject ? restDoc.toObject() : { ...restDoc };
  if (obj.image) {
    obj.imageUrl = obj.image.startsWith('http') ? obj.image : `${getBaseUrl(req)}/images/${obj.image}`;
  } else {
    obj.imageUrl = `${getBaseUrl(req)}/images/placeholder-restaurant.jpg`;
  }
  return obj;
};

// ==========================================
// GET ALL RESTAURANTS (Public / Admin)
// GET /api/restaurants
// ==========================================
router.get('/', async (req, res) => {
  try {
    await ensureSampleRestaurants();
    const restaurants = await Restaurant.find({}).sort({ createdAt: -1 });
    const formatted = restaurants.map((r) => formatRestaurantWithUrl(req, r));
    res.json({ success: true, data: formatted, restaurant: formatted });
  } catch (error) {
    console.error('Error fetching restaurants:', error);
    res.status(500).json({ success: false, message: 'Error fetching restaurants' });
  }
});

// ==========================================
// GET OWNER RESTAURANT PROFILE
// GET /api/restaurants/owner
// ==========================================
router.get('/owner', protect, async (req, res) => {
  try {
    let restaurant = await Restaurant.findOne({ ownerId: req.user._id });
    if (!restaurant) {
      return res.json({ success: false, message: 'No restaurant found for this owner' });
    }
    const formatted = formatRestaurantWithUrl(req, restaurant);
    res.json({ success: true, restaurant: formatted });
  } catch (error) {
    console.error('Error fetching owner restaurant:', error);
    res.status(500).json({ success: false, message: 'Error fetching restaurant profile' });
  }
});

// ==========================================
// REGISTER / UPDATE OWNER RESTAURANT PROFILE
// POST /api/restaurants/owner
// ==========================================
router.post('/owner', protect, upload.single('image'), async (req, res) => {
  try {
    const { name, cuisine, deliveryTime, tags } = req.body;
    let imageFilename = req.file ? req.file.filename : undefined;

    let restaurant = await Restaurant.findOne({ ownerId: req.user._id });

    if (restaurant) {
      if (name) restaurant.name = name;
      if (cuisine) restaurant.cuisine = cuisine;
      if (deliveryTime) restaurant.deliveryTime = deliveryTime;
      if (tags) restaurant.tags = typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : tags;
      if (imageFilename) restaurant.image = imageFilename;

      await restaurant.save();
      const formatted = formatRestaurantWithUrl(req, restaurant);
      return res.json({ success: true, message: 'Restaurant profile updated successfully', restaurant: formatted });
    } else {
      if (!name) {
        return res.status(400).json({ success: false, message: 'Restaurant name is required' });
      }

      restaurant = new Restaurant({
        name,
        cuisine: cuisine || 'General',
        deliveryTime: deliveryTime || '20-30 min',
        image: imageFilename || 'placeholder-restaurant.jpg',
        tags: typeof tags === 'string' ? tags.split(',').map((t) => t.trim()) : tags || [],
        ownerId: req.user._id,
        ownerName: req.user.name,
        isApproved: req.user.role?.toLowerCase() === 'admin' ? true : false,
      });

      await restaurant.save();
      const formatted = formatRestaurantWithUrl(req, restaurant);
      return res.json({ success: true, message: 'Restaurant profile created successfully', restaurant: formatted });
    }
  } catch (error) {
    console.error('Error saving restaurant profile:', error);
    res.status(500).json({ success: false, message: 'Error saving restaurant profile' });
  }
});

// ==========================================
// GET SINGLE RESTAURANT BY ID
// GET /api/restaurants/:id
// ==========================================
router.get('/:id', async (req, res, next) => {
  const { id } = req.params;
  // If id is "owner", skip so it matches the /owner handler
  if (id === 'owner') return next();

  try {
    let restaurant;
    if (mongoose.isValidObjectId(id)) {
      restaurant = await Restaurant.findById(id);
    } else {
      restaurant = await Restaurant.findOne({ name: { $regex: new RegExp(`^${id}$`, 'i') } });
    }

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    const formatted = formatRestaurantWithUrl(req, restaurant);
    res.json({ success: true, restaurant: formatted, data: formatted });
  } catch (error) {
    console.error('Error fetching restaurant detail:', error);
    res.status(500).json({ success: false, message: 'Error fetching restaurant detail' });
  }
});

// ==========================================
// APPROVE RESTAURANT (Admin/Owner)
// POST /api/restaurants/:id/approve
// ==========================================
router.post('/:id/approve', protect, async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid restaurant ID' });
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      id,
      { isApproved: true, isRejected: false },
      { new: true }
    );

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    res.json({ success: true, message: 'Restaurant approved successfully', restaurant });
  } catch (error) {
    console.error('Error approving restaurant:', error);
    res.status(500).json({ success: false, message: 'Error approving restaurant' });
  }
});

// ==========================================
// REJECT RESTAURANT (Admin/Owner)
// POST /api/restaurants/:id/reject
// ==========================================
router.post('/:id/reject', protect, async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid restaurant ID' });
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      id,
      { isApproved: false, isRejected: true },
      { new: true }
    );

    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    res.json({ success: true, message: 'Restaurant rejected successfully', restaurant });
  } catch (error) {
    console.error('Error rejecting restaurant:', error);
    res.status(500).json({ success: false, message: 'Error rejecting restaurant' });
  }
});

// ==========================================
// DELETE RESTAURANT (Admin/Owner)
// DELETE /api/restaurants/:id
// ==========================================
router.delete('/:id', protect, async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: 'Invalid restaurant ID' });
    }

    const restaurant = await Restaurant.findById(id);
    if (!restaurant) {
      return res.status(404).json({ success: false, message: 'Restaurant not found' });
    }

    await Restaurant.findByIdAndDelete(id);
    res.json({ success: true, message: 'Restaurant deleted successfully' });
  } catch (error) {
    console.error('Error deleting restaurant:', error);
    res.status(500).json({ success: false, message: 'Error deleting restaurant' });
  }
});

export default router;
