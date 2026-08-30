import mongoose from 'mongoose';

const CouponSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },
  discount: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  active: {
    type: Boolean,
    default: true
  },
  expireDate: {
    type: Date,
    required: true
  }
});

const Coupon = mongoose.model('Coupon', CouponSchema);
export default Coupon;
