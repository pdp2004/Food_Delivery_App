import React, { useState, useContext } from "react";
import "./RestaurantRegistration.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const RestaurantRegistration = () => {
  const navigate = useNavigate();
  const { url, token, fetchRestaurant } = useContext(StoreContext);
  
  const [image, setImage] = useState(false);
  const [data, setData] = useState({
    name: "",
    cuisine: "",
    deliveryTime: "",
    tags: "",
  });
  const [loading, setLoading] = useState(false);

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!image) {
      toast.error("Please upload a restaurant banner image");
      return;
    }
    setLoading(true);

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("cuisine", data.cuisine);
    formData.append("deliveryTime", data.deliveryTime);
    formData.append("tags", data.tags);
    formData.append("image", image);

    try {
      const response = await axios.post(`${url}/api/restaurants/owner`, formData, {
        headers: { token, Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        toast.success(response.data.message);
        // Refresh restaurant state
        await fetchRestaurant(token);
        navigate("/dashboard");
      } else {
        toast.error(response.data.message || "Failed to register restaurant");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to register restaurant profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-page">
      <div className="registration-container animate-fade-in">
        <div className="registration-header">
          <h3>Set Up Your Restaurant Profile</h3>
          <p>Provide details about your restaurant to start listing food items and accepting orders.</p>
        </div>

        <form onSubmit={onSubmitHandler} className="registration-form flex-col">
          <div className="image-upload-wrapper flex-col">
            <p className="field-label">Restaurant Banner Image</p>
            <label htmlFor="image" className="upload-area">
              {image ? (
                <img src={URL.createObjectURL(image)} alt="Preview" className="image-preview" />
              ) : (
                <div className="upload-placeholder">
                  <i className="fas fa-cloud-upload-alt upload-icon"></i>
                  <span>Upload Banner Image</span>
                </div>
              )}
            </label>
            <input
              onChange={(e) => setImage(e.target.files[0])}
              type="file"
              id="image"
              hidden
              required
            />
          </div>

          <div className="form-grid">
            <div className="form-group flex-col">
              <label htmlFor="name">Restaurant Name</label>
              <input
                onChange={onChangeHandler}
                value={data.name}
                type="text"
                name="name"
                id="name"
                placeholder="e.g. Pasta Palace"
                required
              />
            </div>

            <div className="form-group flex-col">
              <label htmlFor="cuisine">Cuisine Type</label>
              <input
                onChange={onChangeHandler}
                value={data.cuisine}
                type="text"
                name="cuisine"
                id="cuisine"
                placeholder="e.g. Italian • Fast Food"
                required
              />
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group flex-col">
              <label htmlFor="deliveryTime">Estimated Delivery Time</label>
              <input
                onChange={onChangeHandler}
                value={data.deliveryTime}
                type="text"
                name="deliveryTime"
                id="deliveryTime"
                placeholder="e.g. 20-30 min"
                required
              />
            </div>

            <div className="form-group flex-col">
              <label htmlFor="tags">Tags (comma-separated)</label>
              <input
                onChange={onChangeHandler}
                value={data.tags}
                type="text"
                name="tags"
                id="tags"
                placeholder="e.g. Pizza, Pasta, Salad"
                required
              />
            </div>
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? (
              <span><i className="fas fa-spinner fa-spin"></i> Registering...</span>
            ) : (
              "REGISTER RESTAURANT"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default RestaurantRegistration;
