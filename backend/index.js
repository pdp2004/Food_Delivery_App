import 'dotenv/config';

import express from 'express';
import cors from 'cors';
import fs from 'fs';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';

import connectDB from './config/db.js';

// Routes
import authRoutes from './routes/auth.js';
import foodRoutes from './routes/food.js';
import restaurantRoutes from './routes/restaurants.js';
import orderRoutes from './routes/orders.js';
import cartRoutes from './routes/cart.js';
import categoryRoutes from './routes/category.js';
import couponRoutes from './routes/coupon.js';
import reviewRoutes from './routes/reviews.js';

// Connect MongoDB
connectDB();

// Ensure uploads directory exists
if (!fs.existsSync('./uploads')) {
  fs.mkdirSync('./uploads', { recursive: true });
}

const app = express();
const server = http.createServer(app);

// Socket.IO
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

// Socket.IO connection
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Join order room
  socket.on('joinOrder', (orderId) => {
    if (!orderId) return;

    socket.join(orderId);

    console.log(`Socket ${socket.id} joined order: ${orderId}`);
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// -------------------------
// Middlewares
// -------------------------

app.use(
  cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: false,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Pass Socket.IO to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Static images
app.use('/images', express.static('./uploads'));

// -------------------------
// API Routes
// -------------------------

app.use('/api/auth', authRoutes);
app.use('/api/food', foodRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/category', categoryRoutes);
app.use('/api/coupon', couponRoutes);
app.use('/api/reviews', reviewRoutes);

// -------------------------
// Base Route
// -------------------------

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'FoodDash API is running...',
  });
});

// -------------------------
// 404 Handler
// -------------------------

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// -------------------------
// Global Error Handler
// -------------------------

app.use((err, req, res, next) => {
  console.error('Server Error:', err);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

// -------------------------
// Start Server
// -------------------------

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`🚀 FoodDash server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}`);
});