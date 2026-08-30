import mongoose from 'mongoose';

// Order Schema with Live Tracking & Delivery Details
const OrderSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  items: { type: Array, required: true },
  amount: { type: Number, required: true },
  address: { type: Object, required: true },
  status: { type: String, default: "Pending" },
  date: { type: Date, default: Date.now },
  payment: { type: Boolean, default: false },
  
  // Real-time Order Tracking Extensions
  estimatedMinutes: { type: Number, default: 25 },
  driverInfo: {
    name: { type: String, default: "Alex Rivera" },
    phone: { type: String, default: "+1 (555) 234-5678" },
    vehicle: { type: String, default: "Honda Super Cub • SF-4092" },
    rating: { type: Number, default: 4.9 },
    avatar: { type: String, default: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" }
  },
  storeLocation: {
    name: { type: String, default: "FoodDash Kitchen" },
    address: { type: String, default: "742 Evergreen Terrace, Downtown" },
    lat: { type: Number, default: 37.7749 },
    lng: { type: Number, default: -122.4194 }
  },
  deliveryLocation: {
    lat: { type: Number, default: 37.7833 },
    lng: { type: Number, default: -122.4167 }
  },
  driverLocation: {
    lat: { type: Number, default: 37.7749 },
    lng: { type: Number, default: -122.4194 },
    heading: { type: Number, default: 45 }
  },
  timeline: [
    {
      status: { type: String, required: true },
      title: { type: String },
      description: { type: String },
      timestamp: { type: Date, default: Date.now }
    }
  ]
}, { timestamps: true });

const Order = mongoose.model('Order', OrderSchema);

export default Order;