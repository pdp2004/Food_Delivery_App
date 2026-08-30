import express from "express";
import mongoose from "mongoose";
import orderModel from "../models/Order.js";
import userModel from "../models/User.js";
import Stripe from "stripe";
import { protect } from "../middleware/auth.js";
import { startDriverSimulation, stopDriverSimulation } from "../utils/driverSimulator.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "dummy_key");
const orderRouter = express.Router();

// placing user order for frontend
const placeOrder = async (req, res) => {
  const frontend_url = process.env.FRONTEND_URL || "http://localhost:5173";
  const { address, items, amount, paymentMethod } = req.body;

  try {
    const initialStatus = paymentMethod === 'cod' ? 'Food Processing' : 'Pending';
    const initialTimeline = [
      {
        status: initialStatus,
        title: 'Order Received',
        description: 'Your order has been placed and received by the restaurant.',
        timestamp: new Date()
      }
    ];

    // Generate random offset coordinates near SF city center for visual dynamic map display
    const storeLat = 37.7749 + (Math.random() - 0.5) * 0.02;
    const storeLng = -122.4194 + (Math.random() - 0.5) * 0.02;
    const destLat = storeLat + 0.015 + (Math.random() - 0.5) * 0.01;
    const destLng = storeLng + 0.015 + (Math.random() - 0.5) * 0.01;

    const newOrder = new orderModel({
      userId: req.user._id,
      items: items,
      amount: amount,
      address: address,
      payment: paymentMethod === 'cod' ? false : false,
      status: initialStatus,
      timeline: initialTimeline,
      estimatedMinutes: 25,
      storeLocation: {
        name: items[0]?.restaurantName || "FoodDash Express Kitchen",
        address: "742 Evergreen Terrace, San Francisco, CA",
        lat: storeLat,
        lng: storeLng
      },
      deliveryLocation: {
        address: `${address.street}, ${address.city}`,
        lat: destLat,
        lng: destLng
      },
      driverLocation: {
        lat: storeLat,
        lng: storeLng,
        heading: 45
      },
      driverInfo: {
        name: "Alex Rivera",
        phone: "+1 (555) 234-5678",
        vehicle: "Honda Super Cub • SF-4092",
        rating: 4.9,
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
      }
    });

    await newOrder.save();
    await userModel.findByIdAndUpdate(req.user._id, { cartData: {} });

    // If Cash on Delivery was selected
    if (paymentMethod === 'cod') {
      if (req.io) {
        req.io.emit("newOrder", newOrder);
      }
      return res.json({
        success: true,
        session_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}&method=cod`
      });
    }

    // Handle Stripe Payment Gateway Checkout Session
    let session_url = `${frontend_url}/verify?success=true&orderId=${newOrder._id}`;

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (stripeKey && stripeKey !== "dummy_key") {
      try {
        const line_items = items.map((item) => ({
          price_data: {
            currency: "usd",
            product_data: {
              name: item.name,
            },
            unit_amount: Math.round(item.price * 100),
          },
          quantity: item.quantity,
        }));

        line_items.push({
          price_data: {
            currency: "usd",
            product_data: {
              name: "Delivery Fee",
            },
            unit_amount: 2 * 100,
          },
          quantity: 1,
        });

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: line_items,
          mode: "payment",
          success_url: `${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
          cancel_url: `${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
          customer_email: address.email || req.user.email,
        });
        session_url = session.url;
      } catch (stripeErr) {
        console.log("Stripe checkout creation notice:", stripeErr.message);
      }
    }

    res.json({ success: true, session_url });
  } catch (error) {
    console.log("Error placing order:", error);
    res.json({ success: false, message: "Error placing order" });
  }
};

const verifyOrder = async (req, res) => {
  const { orderId, success } = req.body;
  try {
    if (!orderId || !mongoose.isValidObjectId(orderId)) {
      return res.json({ success: false, message: "Invalid Order ID" });
    }
    if (success == "true" || success === true) {
      const existingOrder = await orderModel.findById(orderId);
      const newStatus = (existingOrder && existingOrder.status === 'Pending') ? 'Food Processing' : (existingOrder?.status || 'Food Processing');

      const order = await orderModel.findByIdAndUpdate(
        orderId,
        {
          payment: true,
          status: newStatus,
          $push: {
            timeline: {
              status: "Paid",
              title: "Payment Confirmed",
              description: "Online payment successfully received.",
              timestamp: new Date()
            }
          }
        },
        { new: true }
      );
      
      // Emit the verified new order via Socket.io
      if (req.io && order) {
        req.io.emit("newOrder", order);
        console.log(`Socket event newOrder emitted for order ${orderId}`);
      }

      res.json({ success: true, message: "Paid" });
    } else {
      await orderModel.findByIdAndDelete(orderId);
      res.json({ success: false, message: "Not Paid" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// user orders for frontend
const userOrders = async (req, res) => {
  try {
    const orders = await orderModel.find({ userId: req.user._id }).sort({ createdAt: -1, date: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// Fetch live order tracking details for specific order
const getOrderTracking = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.json({ success: false, message: "Invalid Order ID" });
    }
    const order = await orderModel.findById(id);
    if (!order) {
      return res.json({ success: false, message: "Order not found" });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    console.error("Error fetching order tracking:", error);
    res.json({ success: false, message: "Error fetching order tracking" });
  }
};

// Listing orders for admin pannel
const listOrders = async (req, res) => {
  try {
    let userData = req.user;
    if (userData && (userData.role?.toLowerCase() === "admin" || userData.role?.toLowerCase() === "owner" || userData.role?.toLowerCase() === "seller")) {
      const orders = await orderModel.find({}).sort({ date: -1 });
      res.json({ success: true, data: orders });
    } else {
      res.json({ success: false, message: "Unauthorized access" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

// Helper for timeline descriptors
const getTimelineDetails = (status) => {
  switch (status) {
    case 'Accepted':
      return { title: 'Order Confirmed', description: 'Restaurant has accepted your order.' };
    case 'Preparing':
      return { title: 'Preparing Food', description: 'Kitchen chef is freshly preparing your items.' };
    case 'Ready for Pickup':
      return { title: 'Ready for Pickup', description: 'Order is packed and waiting for delivery partner.' };
    case 'Out for Delivery':
      return { title: 'Out for Delivery', description: 'Rider picked up your food and is on the way!' };
    case 'Delivered':
      return { title: 'Delivered', description: 'Order successfully delivered. Enjoy your meal!' };
    case 'Cancelled':
      return { title: 'Order Cancelled', description: 'The order was cancelled.' };
    default:
      return { title: status, description: `Status changed to ${status}` };
  }
};

// api for updating status
const updateStatus = async (req, res) => {
  try {
    let userData = req.user;
    if (userData && (userData.role?.toLowerCase() === "admin" || userData.role?.toLowerCase() === "owner" || userData.role?.toLowerCase() === "seller")) {
      const { orderId, status } = req.body;
      const details = getTimelineDetails(status);

      const timelineItem = {
        status,
        title: details.title,
        description: details.description,
        timestamp: new Date()
      };

      const updatedOrder = await orderModel.findByIdAndUpdate(
        orderId,
        {
          status: status,
          $push: { timeline: timelineItem }
        },
        { new: true }
      );

      // Handle driver GPS simulation engine
      if (status === 'Out for Delivery') {
        startDriverSimulation(orderId, req.io);
      } else {
        stopDriverSimulation(orderId);
      }

      // Broadcast the real-time order status update to Socket.io clients
      if (req.io) {
        req.io.to(orderId.toString()).emit("statusUpdate", {
          orderId,
          status,
          order: updatedOrder
        });
        req.io.emit("statusUpdate", {
          orderId,
          status,
          order: updatedOrder
        });
        console.log(`Real-time order status update emitted for ${orderId} to: ${status}`);
      }

      res.json({ success: true, message: "Status Updated Successfully", data: updatedOrder });
    } else {
      res.json({ success: false, message: "Unauthorized access" });
    }
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error updating order status" });
  }
};

// Fetch seller orders directly
const ownerOrders = async (req, res) => {
  try {
    let userData = req.user;
    if (!userData) {
      return res.json({ success: false, message: "Unauthorized" });
    }

    const orders = await orderModel.find({}).sort({ date: -1 });
    res.json({ success: true, data: orders });
  } catch (error) {
    console.error("Error fetching owner orders:", error);
    res.json({ success: false, message: "Error fetching orders" });
  }
};

// API to update driver location explicitly (e.g. from rider app or manual control)
const updateDriverLocation = async (req, res) => {
  try {
    const { orderId, lat, lng, heading } = req.body;
    const driverLocation = { lat, lng, heading: heading || 0 };

    const updatedOrder = await orderModel.findByIdAndUpdate(
      orderId,
      { driverLocation },
      { new: true }
    );

    if (req.io) {
      req.io.to(orderId).emit("driverLocationUpdate", {
        orderId,
        driverLocation,
        estimatedMinutes: updatedOrder.estimatedMinutes
      });
      req.io.emit("driverLocationUpdate", {
        orderId,
        driverLocation,
        estimatedMinutes: updatedOrder.estimatedMinutes
      });
    }

    res.json({ success: true, data: updatedOrder });
  } catch (error) {
    console.error("Error updating driver location:", error);
    res.json({ success: false, message: "Error updating driver location" });
  }
};

orderRouter.post("/place", protect, placeOrder);
orderRouter.post("/verify", verifyOrder);
orderRouter.post("/userorders", protect, userOrders);
orderRouter.get("/userorders", protect, userOrders);
orderRouter.get("/track/:id", getOrderTracking);
orderRouter.get("/list", protect, listOrders);
orderRouter.get("/owner", protect, ownerOrders);
orderRouter.post("/status", protect, updateStatus);
orderRouter.post("/driver-location", protect, updateDriverLocation);

export default orderRouter;

