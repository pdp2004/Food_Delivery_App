import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Generate JWT Token
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET || 'asdfghjkl',
    {
      expiresIn: '30d',
    }
  );
};

// ==========================================
// REGISTER
// POST /api/auth/register
// ==========================================
// REGISTER
// POST /api/auth/register
// ==========================================
router.post('/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        msg: 'Please enter all fields',
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing user
    const existingUser = await User.findOne({ email: cleanEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        msg: 'User already exists',
      });
    }

    // Only allow these roles
    const allowedRoles = ['Admin', 'Owner', 'Seller', 'User'];

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        msg: 'Invalid role',
      });
    }

    // Create user
    const user = new User({
      name: name.trim(),
      email: cleanEmail,
      password,
      role: role || 'User',
    });

    await user.save();

    res.status(201).json({
      success: true,
      token: generateToken(user),
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        joined: user.joined,
      },
    });
  } catch (err) {
    console.error('Register error:', err.message);

    res.status(500).json({
      success: false,
      msg: 'Server error',
    });
  }
});

// ==========================================
// LOGIN
// POST /api/auth/login
// ==========================================
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        msg: 'Please enter all fields',
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Find user
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(400).json({
        success: false,
        msg: 'Invalid credentials',
      });
    }

    // Check if user is blocked
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        msg: 'Your account has been blocked. Contact support.',
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        msg: 'Invalid credentials',
      });
    }

    // Success
    res.json({
      success: true,
      token: generateToken(user),
      user: {
        id: user._id,
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        joined: user.joined,
      },
    });
  } catch (err) {
    console.error('Login error:', err.message);

    res.status(500).json({
      success: false,
      msg: 'Server error',
    });
  }
});

// ==========================================
// GET CURRENT USER
// GET /api/auth/me
// ==========================================
router.get('/me', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user._id,
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        joined: req.user.joined,
      },
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      joined: req.user.joined,
    });
  } catch (err) {
    console.error('Get me error:', err.message);

    res.status(500).json({
      success: false,
      msg: 'Server error',
    });
  }
});

// ==========================================
// GET ALL USERS (Admin/Owner only)
// GET /api/auth/users
// ==========================================
router.get('/users', protect, async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner') {
      return res.status(403).json({ success: false, msg: 'Access denied' });
    }
    const users = await User.find({}).select('-password');
    res.json({ success: true, data: users });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, msg: 'Server error' });
  }
});

// ==========================================
// BLOCK/UNBLOCK USER (Admin/Owner only)
// POST /api/auth/users/block
// ==========================================
router.post('/users/block', protect, async (req, res) => {
  try {
    const role = req.user.role?.toLowerCase();
    if (role !== 'admin' && role !== 'owner') {
      return res.status(403).json({ success: false, msg: 'Access denied' });
    }
    const userId = req.body.userId || req.body.id;
    if (!userId) {
      return res.status(400).json({ success: false, msg: 'User ID is required' });
    }
    
    // Prevent blocking oneself
    if (userId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, msg: 'You cannot block yourself' });
    }

    await User.findByIdAndUpdate(userId, { isBlocked: Boolean(req.body.isBlocked) });
    res.json({ success: true, message: `User status updated successfully` });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, msg: 'Server error' });
  }
});

// ==========================================
// UPDATE USER PROFILE (Logged-in user only)
// POST /api/auth/profile/update
// ==========================================
router.post('/profile/update', protect, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, msg: 'User not found' });
    }

    if (name) user.name = name;

    // Check if changing email and if new email already exists
    if (email && email !== user.email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ success: false, msg: 'Email is already registered' });
      }
      user.email = email;
    }

    if (password) {
      user.password = password; // pre-save hook will hash it automatically
    }

    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        joined: user.joined,
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ success: false, msg: 'Server error' });
  }
});

export default router;