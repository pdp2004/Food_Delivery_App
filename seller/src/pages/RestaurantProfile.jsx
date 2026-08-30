import React, { useState, useEffect, useContext } from "react";
import "./RestaurantProfile.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const RestaurantProfile = () => {
  const navigate = useNavigate();
  const { url, token, restaurant, setRestaurant } = useContext(StoreContext);

  // Sub-tabs: 'details' | 'hours' | 'delivery'
  const [activeTab, setActiveTab] = useState("details");

  // Form Fields
  const [name, setName] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [deliveryTime, setDeliveryTime] = useState("");
  const [tags, setTags] = useState("");
  const [openingTime, setOpeningTime] = useState("09:00");
  const [closingTime, setClosingTime] = useState("22:00");
  const [deliveryArea, setDeliveryArea] = useState("All Areas");
  const [deliveryFee, setDeliveryFee] = useState("2.00");
  const [minOrder, setMinOrder] = useState("10.00");
  const [isActive, setIsActive] = useState(true);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    if (restaurant) {
      setName(restaurant.name || "");
      setCuisine(restaurant.cuisine || "");
      setDeliveryTime(restaurant.deliveryTime || "");
      setTags(restaurant.tags ? restaurant.tags.join(", ") : "");
      setOpeningTime(restaurant.openingTime || "09:00");
      setClosingTime(restaurant.closingTime || "22:00");
      setDeliveryArea(restaurant.deliveryArea || "All Areas");
      setDeliveryFee(restaurant.deliveryFee || "2.00");
      setMinOrder(restaurant.minOrder || "10.00");
      setIsActive(restaurant.isActive !== false);
      setImagePreview(restaurant.imageUrl || (restaurant.image ? `${url}/images/${restaurant.image}` : ""));
    }
  }, [token, restaurant, navigate, url]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!name.trim() || !cuisine.trim() || !deliveryTime.trim()) {
      toast.error("Please fill in name, cuisine, and delivery time");
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("id", restaurant._id);
      formData.append("name", name);
      formData.append("cuisine", cuisine);
      formData.append("deliveryTime", deliveryTime);
      formData.append("tags", tags);
      formData.append("openingTime", openingTime);
      formData.append("closingTime", closingTime);
      formData.append("deliveryArea", deliveryArea);
      formData.append("deliveryFee", deliveryFee);
      formData.append("minOrder", minOrder);
      formData.append("isActive", isActive);
      if (image) {
        formData.append("image", image);
      }

      const res = await axios.post(`${url}/api/restaurants/owner`, formData, {
        headers: { token }
      });

      if (res.data.success) {
        toast.success(res.data.message || "Restaurant configuration updated!");
        setRestaurant(res.data.restaurant);
      } else {
        toast.error(res.data.message || "Failed to update restaurant details");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating restaurant profile");
    } finally {
      setSubmitting(false);
    }
  };

  if (!restaurant) return null;

  return (
    <div className="rest-profile-page animate-fade-in">
      <div className="rest-profile-container">
        <div className="rest-profile-header">
          <h3>Restaurant Management</h3>
          <p className="subtitle">Configure restaurant profile, working hours, and delivery settings for {restaurant.name}.</p>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className="rest-sub-tabs">
          <button
            className={`sub-tab-btn ${activeTab === "details" ? "active" : ""}`}
            onClick={() => setActiveTab("details")}
          >
            <i className="fas fa-store"></i> Restaurant Details
          </button>
          <button
            className={`sub-tab-btn ${activeTab === "hours" ? "active" : ""}`}
            onClick={() => setActiveTab("hours")}
          >
            <i className="fas fa-business-time"></i> Business Hours
          </button>
          <button
            className={`sub-tab-btn ${activeTab === "delivery" ? "active" : ""}`}
            onClick={() => setActiveTab("delivery")}
          >
            <i className="fas fa-truck"></i> Delivery Settings
          </button>
        </div>

        <hr />

        <form onSubmit={onSubmitHandler} className="rest-profile-form">
          {/* SECTION 1: RESTAURANT DETAILS */}
          {activeTab === "details" && (
            <div className="tab-section animate-fade-in">
              <div className="banner-upload-section">
                <p className="section-label">Restaurant Logo / Cover Image</p>
                <div className="banner-preview-box">
                  {imagePreview ? (
                    <img src={imagePreview} alt="Restaurant Banner" />
                  ) : (
                    <div className="banner-placeholder">
                      <i className="fas fa-image"></i>
                      <span>No cover photo uploaded</span>
                    </div>
                  )}
                </div>
                <label htmlFor="banner-file" className="btn-upload-lbl">
                  <i className="fas fa-cloud-upload-alt"></i> Choose Cover Image
                </label>
                <input
                  type="file"
                  id="banner-file"
                  accept="image/*"
                  onChange={handleImageChange}
                  hidden
                />
              </div>

              <div className="form-grid">
                <div className="form-group flex-col">
                  <label>Restaurant Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Bella Italia Bistro"
                    required
                  />
                </div>

                <div className="form-group flex-col">
                  <label>Cuisine Type</label>
                  <input
                    type="text"
                    placeholder="e.g. Italian, Pasta, Pizza"
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group flex-col" style={{ width: "100%" }}>
                <label>Restaurant Tags (comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. Fast Food, Organic, Desserts, Vegan Friendly"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>

              <div className="info-summary-card">
                <div className="info-row">
                  <span>Approval Status:</span>
                  <span className="badge-approved">
                    <i className="fas fa-check-circle"></i> Approved & Verified Partner
                  </span>
                </div>
                <div className="info-row">
                  <span>Average Rating:</span>
                  <span className="rating-badge">
                    <i className="fas fa-star"></i> {restaurant.rating || "4.5"} (50+ Reviews)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: BUSINESS HOURS */}
          {activeTab === "hours" && (
            <div className="tab-section animate-fade-in">
              <div className="availability-card flex-row">
                <div className="availability-desc">
                  <p className="card-title">Store Open Status</p>
                  <p className="card-subtitle">Toggle whether your restaurant is currently open to accept online orders.</p>
                </div>
                <div className="status-switch-wrapper">
                  <button
                    type="button"
                    className={`btn-status-toggle ${isActive ? "active" : "inactive"}`}
                    onClick={() => setIsActive(!isActive)}
                  >
                    {isActive ? "OPEN FOR ORDERS" : "CLOSED NOW"}
                  </button>
                </div>
              </div>

              <div className="form-grid" style={{ marginTop: "20px" }}>
                <div className="form-group flex-col">
                  <label>Daily Opening Time</label>
                  <input
                    type="time"
                    value={openingTime}
                    onChange={(e) => setOpeningTime(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group flex-col">
                  <label>Daily Closing Time</label>
                  <input
                    type="time"
                    value={closingTime}
                    onChange={(e) => setClosingTime(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>
          )}

          {/* SECTION 3: DELIVERY SETTINGS */}
          {activeTab === "delivery" && (
            <div className="tab-section animate-fade-in">
              <div className="form-grid">
                <div className="form-group flex-col">
                  <label>Estimated Delivery Time</label>
                  <input
                    type="text"
                    placeholder="e.g. 25-35 mins"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group flex-col">
                  <label>Delivery Area / Radius</label>
                  <input
                    type="text"
                    placeholder="e.g. Within 5 miles, Downtown"
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group flex-col">
                  <label>Delivery Fee ($)</label>
                  <input
                    type="number"
                    step="0.50"
                    placeholder="e.g. 2.50"
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(e.target.value)}
                  />
                </div>

                <div className="form-group flex-col">
                  <label>Minimum Order Amount ($)</label>
                  <input
                    type="number"
                    step="1.00"
                    placeholder="e.g. 10.00"
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-actions-bar">
            <button type="submit" className="save-profile-btn" disabled={submitting}>
              {submitting ? "Saving..." : "Save Restaurant Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RestaurantProfile;
