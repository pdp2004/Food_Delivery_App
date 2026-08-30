import React, { useContext, useEffect, useState } from "react";
import "./PlaceOrder.css";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from 'react-router-dom';
import { processStripeCheckout } from "../services/stripeService";

const PlaceOrder = () => {
  const navigate = useNavigate();

  const {
    getTotalCartAmount,
    token,
    food_list,
    cartItems,
    url,
    appliedCoupon,
    setAppliedCoupon
  } = useContext(StoreContext);

  const [data, setData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    street: "",
    city: "",
    state: "",
    zipcode: "",
    country: "",
    phone: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = getTotalCartAmount();
  const discountAmount = appliedCoupon ? subtotal * (appliedCoupon.discount / 100) : 0;
  const deliveryFee = subtotal === 0 ? 0 : 2;
  const total = subtotal === 0 ? 0 : Math.max(0, subtotal - discountAmount) + deliveryFee;

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  const placeOrder = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    let orderItems = [];
    food_list.map((item) => {
      if (cartItems[item._id] > 0) {
        let itemInfo = { ...item };
        itemInfo["quantity"] = cartItems[item._id];
        orderItems.push(itemInfo);
      }
      return null;
    });

    let orderData = {
      address: data,
      items: orderItems,
      amount: total,
      paymentMethod: paymentMethod,
    };
    
    try {
      let response = await axios.post(url + "/api/orders/place", orderData, {
        headers: { token, Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setAppliedCoupon(null);
        const { session_url } = response.data;
        if (paymentMethod === "stripe") {
          toast.info("Redirecting to Stripe Payment Gateway...");
          await processStripeCheckout(session_url);
        } else {
          window.location.replace(session_url);
        }
      } else {
        toast.error(response.data.message || "Error placing order");
        setIsSubmitting(false);
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Error placing order");
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!token) {
      toast.error("Please Login first");
      navigate("/cart");
    }
    else if (getTotalCartAmount() === 0) {
      toast.error("Please Add Items to Cart");
      navigate("/cart");
    }
  }, [token, navigate, getTotalCartAmount]);

  return (
    <form className="place-order" onSubmit={placeOrder}>
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input
            required
            name="firstName"
            value={data.firstName}
            onChange={onChangeHandler}
            type="text"
            placeholder="First name"
          />
          <input
            required
            name="lastName"
            value={data.lastName}
            onChange={onChangeHandler}
            type="text"
            placeholder="Last name"
          />
        </div>
        <input
          required
          name="email"
          value={data.email}
          onChange={onChangeHandler}
          type="email"
          placeholder="Email Address"
        />
        <input
          required
          name="street"
          value={data.street}
          onChange={onChangeHandler}
          type="text"
          placeholder="Street"
        />
        <div className="multi-fields">
          <input
            required
            name="city"
            value={data.city}
            onChange={onChangeHandler}
            type="text"
            placeholder="City"
          />
          <input
            required
            name="state"
            value={data.state}
            onChange={onChangeHandler}
            type="text"
            placeholder="State"
          />
        </div>
        <div className="multi-fields">
          <input
            required
            name="zipcode"
            value={data.zipcode}
            onChange={onChangeHandler}
            type="text"
            placeholder="Zip Code"
          />
          <input
            required
            name="country"
            value={data.country}
            onChange={onChangeHandler}
            type="text"
            placeholder="Country"
          />
        </div>
        <input
          required
          name="phone"
          value={data.phone}
          onChange={onChangeHandler}
          type="text"
          placeholder="Phone"
        />
      </div>
      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Totals</h2>
          <div>
            <div className="cart-total-details">
              <p>Subtotal</p>
              <p>${subtotal.toFixed(2)}</p>
            </div>
            <hr />
            
            {appliedCoupon && (
              <>
                <div className="cart-total-details text-success" style={{ color: '#2b8a3e', fontWeight: 600 }}>
                  <p>Coupon Promo ({appliedCoupon.code} - {appliedCoupon.discount}%)</p>
                  <p>-${discountAmount.toFixed(2)}</p>
                </div>
                <hr />
              </>
            )}

            <div className="cart-total-details">
              <p>Delivery Fee</p>
              <p>${deliveryFee.toFixed(2)}</p>
            </div>
            <hr />
            <div className="cart-total-details">
              <b>Total</b>
              <b>${total.toFixed(2)}</b>
            </div>
          </div>

          {/* Payment Method Selection */}
          <div className="payment-section">
            <h3>Select Payment Method</h3>
            <div className="payment-options">
              {/* Stripe Option */}
              <div
                className={`payment-option ${paymentMethod === "stripe" ? "selected" : ""}`}
                onClick={() => setPaymentMethod("stripe")}
              >
                <div className="payment-option-left">
                  <input
                    type="radio"
                    id="stripe-radio"
                    name="paymentMethod"
                    value="stripe"
                    checked={paymentMethod === "stripe"}
                    onChange={() => setPaymentMethod("stripe")}
                  />
                  <div>
                    <div className="payment-option-title">
                      Stripe Gateway <span className="stripe-badge">STRIPE</span>
                    </div>
                    <div className="payment-option-subtitle">
                      Credit / Debit Card, Apple Pay & Google Pay
                    </div>
                  </div>
                </div>
                <div className="payment-icons">
                  <i className="fab fa-cc-visa" style={{ color: '#1a1f71' }}></i>
                  <i className="fab fa-cc-mastercard" style={{ color: '#eb001b' }}></i>
                  <i className="fab fa-cc-amex" style={{ color: '#006fcf' }}></i>
                  <i className="fab fa-stripe" style={{ color: '#635bff', fontSize: '1.5rem' }}></i>
                </div>
              </div>

              {/* Cash On Delivery Option */}
              <div
                className={`payment-option ${paymentMethod === "cod" ? "selected" : ""}`}
                onClick={() => setPaymentMethod("cod")}
              >
                <div className="payment-option-left">
                  <input
                    type="radio"
                    id="cod-radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />
                  <div>
                    <div className="payment-option-title">
                      Cash on Delivery
                    </div>
                    <div className="payment-option-subtitle">
                      Pay in cash upon food arrival
                    </div>
                  </div>
                </div>
                <div className="payment-icons">
                  <i className="fas fa-money-bill-wave" style={{ color: '#2b8a3e' }}></i>
                </div>
              </div>
            </div>

            {paymentMethod === "stripe" && (
              <div className="stripe-info-box">
                <i className="fas fa-lock"></i>
                <span>
                  Protected by 256-bit Stripe SSL Encryption. Your payment details are processed directly by Stripe's secure infrastructure.
                </span>
              </div>
            )}
          </div>

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                <span>Processing Order...</span>
              </>
            ) : paymentMethod === "stripe" ? (
              <>
                <i className="fas fa-lock"></i>
                <span>PROCEED TO STRIPE PAYMENT</span>
              </>
            ) : (
              <>
                <i className="fas fa-check-circle"></i>
                <span>PLACE ORDER (COD)</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
