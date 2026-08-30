import express from 'express';
import multer from 'multer';
import Category from '../models/Category.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => {
    return cb(null, `${Date.now()}${file.originalname}`);
  }
});
const upload = multer({ storage: storage });

const getBaseUrl = (req) => `${req.protocol}://${req.get('host')}`;

const formatCategoryWithUrl = (req, catDoc) => {
  if (!catDoc) return null;
  const obj = catDoc.toObject ? catDoc.toObject() : { ...catDoc };
  if (obj.image) {
    obj.imageUrl = obj.image.startsWith('http') ? obj.image : `${getBaseUrl(req)}/images/${obj.image}`;
  } else {
    obj.imageUrl = `${getBaseUrl(req)}/images/placeholder-food.jpg`;
  }
  return obj;
};

// Get all categories (Public)
router.get('/list', async (req, res) => {
  try {
    const categories = await Category.find({});
    const formatted = categories.map((c) => formatCategoryWithUrl(req, c));
    res.json({ success: true, data: formatted });
  } catch (err) {
    console.error('Error fetching categories:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add a category (Admin/Owner/Seller)
router.post('/add', protect, upload.single('image'), async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner' && role !== 'seller') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { name } = req.body;
    if (!name || !req.file) {
      return res.status(400).json({ success: false, message: 'Name and image are required' });
    }

    const category = new Category({
      name,
      image: req.file.filename
    });

    await category.save();
    const formatted = formatCategoryWithUrl(req, category);
    res.json({ success: true, message: 'Category added successfully', category: formatted });
  } catch (err) {
    console.error('Error adding category:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete a category (Admin/Owner/Seller)
const deleteCategoryHandler = async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner' && role !== 'seller') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const catId = req.params.id || req.body.id;
    if (!catId) {
      return res.status(400).json({ success: false, message: 'Category ID is required' });
    }

    const category = await Category.findById(catId);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await Category.findByIdAndDelete(catId);
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    console.error('Error deleting category:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

router.delete('/:id', protect, deleteCategoryHandler);
router.post('/remove', protect, deleteCategoryHandler);

export default router;
