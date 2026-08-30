import express from "express";
import fs from "fs";
import multer from "multer";
import mongoose from "mongoose";
import foodModel from "../models/foodModel.js";
import { protect } from "../middleware/auth.js";

const restaurantRouter = express.Router();

// Image Storage Engine
const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => {
    return cb(null, `${Date.now()}${file.originalname}`);
  }
});

const upload = multer({ storage: storage });

const getBaseUrl = (req) => `${req.protocol}://${req.get('host')}`;

const formatFoodWithUrl = (req, foodDoc) => {
  const obj = foodDoc.toObject ? foodDoc.toObject() : { ...foodDoc };
  if (obj.image) {
    obj.imageUrl = obj.image.startsWith('http') ? obj.image : `${getBaseUrl(req)}/images/${obj.image}`;
  } else {
    obj.imageUrl = `${getBaseUrl(req)}/images/placeholder-food.jpg`;
  }
  return obj;
};

// Add food item
const addFood = async (req, res) => {
  if (!req.file) {
    return res.json({ success: false, message: "Image not uploaded" });
  }
  const { name, description, price, category, restaurantId, restaurantName } = req.body;
  if (!name || price === undefined || isNaN(Number(price))) {
    return res.json({ success: false, message: "Please provide valid name and price" });
  }

  let image_filename = `${req.file.filename}`;
  const food = new foodModel({
    name: name.trim(),
    description: description ? description.trim() : "",
    price: Number(price),
    category: category || "General",
    image: image_filename,
    ownerId: req.user._id,
    ownerName: req.user.name,
    restaurantId: restaurantId || req.user._id.toString(),
    restaurantName: restaurantName || req.user.name,
  });
  try {
    let userData = req.user;
    if (userData && (userData.role?.toLowerCase() === "admin" || userData.role?.toLowerCase() === "owner" || userData.role?.toLowerCase() === "seller")) {
      await food.save();
      const foodObj = formatFoodWithUrl(req, food);
      res.json({ success: true, message: "Food Added Successfully", food: foodObj });
    } else {
      res.json({ success: false, message: "Unauthorized access" });
    }
  } catch (error) {
    console.error("Error adding food:", error);
    res.json({ success: false, message: "Error adding food item" });
  }
};

// List all foods (Public)
const listFood = async (req, res) => {
  try {
    const foods = await foodModel.find({});
    const formattedFoods = foods.map(f => formatFoodWithUrl(req, f));
    res.json({ success: true, data: formattedFoods });
  } catch (error) {
    console.error("Error listing food:", error);
    res.json({ success: false, message: "Error fetching food list" });
  }
};

// List foods owned by current logged-in seller
const ownerFood = async (req, res) => {
  try {
    const foods = await foodModel.find({
      $or: [
        { ownerId: req.user._id },
        { restaurantId: req.user._id.toString() }
      ]
    }).sort({ createdAt: -1 });

    const formattedFoods = foods.map(f => formatFoodWithUrl(req, f));
    res.json({ success: true, data: formattedFoods });
  } catch (error) {
    console.error("Error fetching owner food:", error);
    res.json({ success: false, message: "Error fetching seller foods" });
  }
};

// Remove food item
const removeFood = async (req, res) => {
  try {
    let userData = req.user;
    if (userData && (userData.role?.toLowerCase() === "admin" || userData.role?.toLowerCase() === "owner" || userData.role?.toLowerCase() === "seller")) {
      const foodId = req.params.id || req.body.id;
      if (!foodId || !mongoose.isValidObjectId(foodId)) {
        return res.json({ success: false, message: "Invalid Food ID" });
      }
      const food = await foodModel.findById(foodId);
      if (food) {
        if (food.image && !food.image.startsWith('http')) {
          fs.unlink(`uploads/${food.image}`, () => {});
        }
        await foodModel.findByIdAndDelete(foodId);
        res.json({ success: true, message: "Food Item Deleted Successfully" });
      } else {
        res.json({ success: false, message: "Food item not found" });
      }
    } else {
      res.json({ success: false, message: "Unauthorized access" });
    }
  } catch (error) {
    console.error("Error removing food:", error);
    res.json({ success: false, message: "Error removing food item" });
  }
};

// Get single food item by ID
const getFoodById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid Food ID" });
    }
    const food = await foodModel.findById(id);
    if (!food) {
      return res.status(404).json({ success: false, message: "Food item not found" });
    }
    const formatted = formatFoodWithUrl(req, food);
    res.json({ success: true, data: formatted });
  } catch (error) {
    console.error("Error fetching food item:", error);
    res.status(500).json({ success: false, message: "Error fetching food item" });
  }
};

// Edit food item
const editFood = async (req, res) => {
  try {
    let userData = req.user;
    if (userData && (userData.role?.toLowerCase() === "admin" || userData.role?.toLowerCase() === "owner" || userData.role?.toLowerCase() === "seller")) {
      const id = req.params.id || req.body.id;
      const { name, description, price, category, inStock, restaurantName, restaurantId } = req.body;
      if (!id || !mongoose.isValidObjectId(id)) {
        return res.json({ success: false, message: "Invalid Food ID" });
      }

      const food = await foodModel.findById(id);
      if (!food) {
        return res.json({ success: false, message: "Food item not found" });
      }

      if (name !== undefined) food.name = name;
      if (description !== undefined) food.description = description;
      if (price !== undefined && !isNaN(Number(price))) food.price = Number(price);
      if (category !== undefined) food.category = category;
      if (inStock !== undefined) food.inStock = Boolean(inStock);
      if (restaurantName !== undefined) food.restaurantName = restaurantName;
      if (restaurantId !== undefined) food.restaurantId = restaurantId;

      if (req.file) {
        if (food.image && !food.image.startsWith('http')) {
          fs.unlink(`uploads/${food.image}`, () => {});
        }
        food.image = req.file.filename;
      }

      await food.save();
      const formattedFood = formatFoodWithUrl(req, food);
      res.json({ success: true, message: "Food Item Updated Successfully", food: formattedFood });
    } else {
      res.json({ success: false, message: "Access denied" });
    }
  } catch (error) {
    console.error("Error editing food:", error);
    res.json({ success: false, message: "Error updating food item" });
  }
};

// Toggle stock status
const toggleStock = async (req, res) => {
  try {
    let userData = req.user;
    if (userData && (userData.role?.toLowerCase() === "admin" || userData.role?.toLowerCase() === "owner" || userData.role?.toLowerCase() === "seller")) {
      const id = req.params.id || req.body.id;
      if (!id || !mongoose.isValidObjectId(id)) {
        return res.json({ success: false, message: "Invalid Food ID" });
      }

      const food = await foodModel.findById(id);
      if (!food) {
        return res.json({ success: false, message: "Food item not found" });
      }

      food.inStock = !food.inStock;
      await food.save();

      res.json({
        success: true,
        message: `Stock status updated to ${food.inStock ? 'In Stock' : 'Out of Stock'}`,
        inStock: food.inStock
      });
    } else {
      res.json({ success: false, message: "Access denied" });
    }
  } catch (error) {
    console.error("Error toggling stock:", error);
    res.json({ success: false, message: "Error toggling stock status" });
  }
};

restaurantRouter.post("/add", protect, upload.single("image"), addFood);
restaurantRouter.get("/list", listFood);
restaurantRouter.get("/owner", protect, ownerFood);
restaurantRouter.get("/:id", getFoodById);
restaurantRouter.post("/remove", protect, removeFood);
restaurantRouter.delete("/:id", protect, removeFood);
restaurantRouter.post("/edit", protect, upload.single("image"), editFood);
restaurantRouter.put("/:id", protect, upload.single("image"), editFood);
restaurantRouter.post("/toggle-stock", protect, toggleStock);
restaurantRouter.post("/:id/toggle-stock", protect, toggleStock);

export default restaurantRouter;
