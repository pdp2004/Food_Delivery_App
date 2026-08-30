import mongoose from 'mongoose';

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  category: { type: String, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  ownerName: { type: String },
  restaurantId: { type: String },
  restaurantName: { type: String },
  inStock: { type: Boolean, default: true },
  rating: { type: Number, default: 4.5 },
  prepTime: { type: String, default: "15-25 min" }
}, { timestamps: true });

const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);
export default foodModel;
