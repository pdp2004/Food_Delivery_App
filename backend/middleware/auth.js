import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.headers.token) {
    token = req.headers.token;
  }

  if (!token) {
    return res.status(401).json({ success: false, msg: 'Not authorized, token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'asdfghjkl');
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return res.status(401).json({ success: false, msg: 'User no longer exists' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ success: false, msg: 'Your account has been blocked' });
    }

    req.user = user;
    req.body = req.body || {}; // Safety check to prevent crash if req.body is undefined
    req.body.userId = decoded.id; // Support routes expecting userId in body
    next();
  } catch (err) {
    return res.status(401).json({ success: false, msg: 'Invalid token' });
  }
};