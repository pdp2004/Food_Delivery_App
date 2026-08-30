import React, { useContext, useState } from "react";
import "./Cart.css";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const Cart = () => {
  const {
    food_list,
    cartItems,
    addToCart,
    removeFromCart,
    deleteFromCart,
    getTotalCartAmount,
    url,
    appliedCoupon,
    setAppliedCoupon
  } = useContext(StoreContext);

  const navigate = useNavigate();
  const [promoInput, setPromoInput] = useState("");
  const [submittingPromo, setSubmittingPromo] = useState(false);

  const hasItems = Object.keys(cartItems).some((key) => cartItems[key] > 0);

  const subtotal = getTotalCartAmount();
  const discountAmount = appliedCoupon ? subtotal * (appliedCoupon.discount / 100) : 0;
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const total = subtotal === 0 ? 0 : Math.max(0, subtotal - discountAmount) + deliveryFee;

  const handleProceedToCheckout = () => {
    navigate("/placeorders");
  };

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) {
      toast.error("Please enter a coupon code");
      return;
    }
    try {
      setSubmittingPromo(true);
      const res = await axios.post(`${url}/api/coupon/apply`, { code: promoInput });
      if (res.data.success) {
        toast.success(res.data.message);
        setAppliedCoupon({
          code: res.data.code,
          discount: res.data.discount
        });
        setPromoInput("");
      } else {
        toast.error(res.data.message || "Failed to apply coupon");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Invalid coupon code");
    } finally {
      setSubmittingPromo(false);
    }
  };

  if (!hasItems) {
    return (
      <div className="cart">
        <div className="cart-empty-container">
          <i className="fas fa-shopping-basket cart-empty-icon"></i>
          <h2>Your Cart is Empty</h2>
          <p>Looks like you haven't added anything to your cart yet. Let's find some delicious meals!</p>
          <button type="button" className="cart-empty-btn" onClick={() => navigate("/foods")}>
            Browse Food Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart">
      {/* =========================
          CART ITEMS
      ========================= */}
      <div className="cart-items">
        <div className="cart-items-title">
          <p>Items</p>
          <p>Title</p>
          <p>Price</p>
          <p>Quantity</p>
          <p>Total</p>
          <p>Remove</p>
        </div>
        <br />
        <hr />

        {food_list.map((item) => {
          if (cartItems[item._id] > 0) {
            return (
              <div key={item._id}>
                <div className="cart-items-title cart-items-item">
                  {/* Image */}
                  <img
                    src={item.imageUrl || (item.image ? `${url}/images/${item.image}` : "/placeholder-food.jpg")}
                    alt={item.name}
                    onError={(e) => {
                      e.target.src = "/placeholder-food.jpg";
                    }}
                  />

                  {/* Name */}
                  <p>{item.name}</p>

                  {/* Price */}
                  <p>
                    ${Number(item.price).toFixed(2)}
                  </p>

                  {/* Quantity Controller */}
                  <div className="cart-qty-control">
                    <button type="button" onClick={() => removeFromCart(item._id)}>-</button>
                    <span>{cartItems[item._id]}</span>
                    <button type="button" onClick={() => addToCart(item._id, item)}>+</button>
                  </div>

                  {/* Item Total */}
                  <p>
                    $
                    {(
                      Number(item.price) *
                      cartItems[item._id]
                    ).toFixed(2)}
                  </p>

                  {/* Remove */}
                  <p
                    onClick={() =>
                      deleteFromCart(item._id)
                    }
                    className="cross"
                    title="Remove item completely"
                  >
                    x
                  </p>
                </div>
                <hr />
              </div>
            );
          }
          return null;
        })}
      </div>

      {/* =========================
          CART BOTTOM
      ========================= */}
      <div className="cart-bottom">
        {/* =========================
            CART TOTAL
        ========================= */}
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            {/* Subtotal */}
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>${subtotal.toFixed(2)}</p>
            </div>
            <hr />

            {/* Discount */}
            {appliedCoupon && (
              <>
                <div className="cart-total-details text-success" style={{ color: '#2b8a3e', fontWeight: 600 }}>
                  <p>Coupon Promo ({appliedCoupon.code} - {appliedCoupon.discount}%)</p>
                  <p>-${discountAmount.toFixed(2)}</p>
                </div>
                <hr />
              </>
            )}

            {/* Delivery Fee */}
            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>${deliveryFee.toFixed(2)}</p>
            </div>
            <hr />

            {/* Total */}
            <div className="cart-total-details">
              <b>Total</b>
              <b>${total.toFixed(2)}</b>
            </div>
          </div>

          {/* =========================
              PROCEED TO CHECKOUT
          ========================= */}
          <button
            type="button"
            onClick={handleProceedToCheckout}
            disabled={subtotal === 0}
          >
            PROCEED TO CHECKOUT
          </button>
        </div>

        {/* =========================
            PROMO CODE
        ========================= */}
        <div className="cart-promocode">
          <div>
            <p>If you have a promocode, enter it here:</p>
            <form onSubmit={handleApplyCoupon} className="cart-promocode-input">
              <input
                type="text"
                placeholder="Enter Coupon (e.g. SAVE20)"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                disabled={appliedCoupon}
              />
              <button type="submit" disabled={submittingPromo || appliedCoupon}>
                {submittingPromo ? "Applying..." : "Submit"}
              </button>
            </form>

            {appliedCoupon && (
              <div className="applied-coupon-status" style={{ marginTop: '12px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '8px', color: '#2b8a3e', fontWeight: 600 }}>
                <span><i className="fas fa-check-circle"></i> Applied: {appliedCoupon.code} ({appliedCoupon.discount}% Off)</span>
                <button
                  type="button"
                  onClick={() => setAppliedCoupon(null)}
                  style={{ background: 'none', border: 'none', color: '#e23744', cursor: 'pointer', fontWeight: 700, padding: 0 }}
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;