import express from 'express';
import Coupon from '../models/Coupon.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Get all coupons (Admin/Owner only)
router.get('/list', protect, async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner' && role !== 'seller') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const coupons = await Coupon.find({});
    res.json({ success: true, data: coupons });
  } catch (err) {
    console.error('Error fetching coupons:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add a coupon (Admin/Owner/Seller)
router.post('/add', protect, async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner' && role !== 'seller') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { code, discount, expireDate } = req.body;
    if (!code || !discount || !expireDate) {
      return res.status(400).json({ success: false, message: 'All fields are required' });
    }

    const existing = await Coupon.findOne({ code: code.toUpperCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Coupon code already exists' });
    }

    const coupon = new Coupon({
      code: code.toUpperCase(),
      discount: Number(discount),
      expireDate: new Date(expireDate)
    });

    await coupon.save();
    res.json({ success: true, message: 'Coupon created successfully', coupon });
  } catch (err) {
    console.error('Error adding coupon:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete a coupon (Admin/Owner/Seller)
const deleteCouponHandler = async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner' && role !== 'seller') {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const couponId = req.params.id || req.body.id;
    if (!couponId) {
      return res.status(400).json({ success: false, message: 'Coupon ID is required' });
    }

    const coupon = await Coupon.findById(couponId);
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Coupon not found' });
    }

    await Coupon.findByIdAndDelete(couponId);
    res.json({ success: true, message: 'Coupon deleted successfully' });
  } catch (err) {
    console.error('Error deleting coupon:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

router.delete('/:id', protect, deleteCouponHandler);
router.post('/remove', protect, deleteCouponHandler);

// Apply a coupon (Customer/Public)
router.post('/apply', async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Coupon code is required' });
    }

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true });
    if (!coupon) {
      return res.status(400).json({ success: false, message: 'Invalid or inactive coupon code' });
    }

    // Check expiration
    if (new Date() > new Date(coupon.expireDate)) {
      return res.status(400).json({ success: false, message: 'Coupon code has expired' });
    }

    res.json({
      success: true,
      message: 'Coupon applied successfully',
      code: coupon.code,
      discount: coupon.discount
    });
  } catch (err) {
    console.error('Error applying coupon:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
