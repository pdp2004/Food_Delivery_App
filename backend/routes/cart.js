import express from "express";
import userModel from "../models/User.js";
import { protect } from "../middleware/auth.js";

const cartRouter = express.Router();

// add items to user cart
const addToCart = async (req, res) => {
  try {
    let userData = req.user;
    if (!userData) return res.status(401).json({ success: false, message: "User not found" });

    const itemId = req.body.itemId;
    if (!itemId) {
      return res.status(400).json({ success: false, message: "Item ID is required" });
    }

    let cartData = { ...(userData.cartData || {}) };
    if (!cartData[itemId]) {
      cartData[itemId] = 1;
    } else {
      cartData[itemId] += 1;
    }
    await userModel.findByIdAndUpdate(userData._id, { cartData });
    res.json({ success: true, message: "Added to Cart" });
  } catch (error) {
    console.error("Error adding to cart:", error);
    res.json({ success: false, message: "Error" });
  }
};

// remove from cart
const removeFromCart = async (req, res) => {
  try {
    let userData = req.user;
    if (!userData) return res.status(401).json({ success: false, message: "User not found" });

    const itemId = req.body.itemId;
    if (!itemId) {
      return res.status(400).json({ success: false, message: "Item ID is required" });
    }

    let cartData = { ...(userData.cartData || {}) };
    if (req.body.deleteAll) {
      delete cartData[itemId];
    } else if (cartData[itemId] > 1) {
      cartData[itemId] -= 1;
    } else {
      delete cartData[itemId];
    }
    await userModel.findByIdAndUpdate(userData._id, { cartData });
    res.json({ success: true, message: "Removed from Cart" });
  } catch (error) {
    console.error("Error removing from cart:", error);
    res.json({ success: false, message: "Error" });
  }
};

// fetch user cart data
const getCart = async (req, res) => {
  try {
    let userData = req.user;
    if (!userData) return res.status(401).json({ success: false, message: "User not found" });
    let cartData = userData.cartData || {};
    res.json({ success: true, cartData: cartData });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error" });
  }
};

cartRouter.post("/add", protect, addToCart);
cartRouter.post("/remove", protect, removeFromCart);
cartRouter.post("/get", protect, getCart);
cartRouter.get("/get", protect, getCart); // Support both GET and POST for fetching cart

export default cartRouter;
