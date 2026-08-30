import React, { useState, useContext, useEffect } from "react";
import "./Add.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const Add = () => {
  const navigate = useNavigate();
  const { url, token, restaurant, fetchFoods } = useContext(StoreContext);

  const [image, setImage] = useState(false);
  const [data, setData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
  });
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    } else if (!restaurant) {
      navigate("/register-restaurant");
      return;
    }

    const fetchCategories = async () => {
      try {
        const res = await axios.get(`${url}/api/category/list`);
        if (res.data.success) {
          setCategories(res.data.data);
          if (res.data.data.length > 0) {
            setData(d => ({ ...d, category: res.data.data[0].name }));
          }
        }
      } catch (error) {
        console.error("Error fetching categories for seller add food:", error);
      }
    };
    fetchCategories();
  }, [token, restaurant, navigate, url]);

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!image) {
      toast.error("Please choose a food product image");
      return;
    }
    setLoading(true);

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", Number(data.price));
    formData.append("category", data.category);
    formData.append("image", image);
    formData.append("restaurantId", restaurant._id);
    formData.append("restaurantName", restaurant.name);

    try {
      const response = await axios.post(`${url}/api/food/add`, formData, {
        headers: { token }
      });
      if (response.data.success) {
        setData({
          name: "",
          description: "",
          price: "",
          category: categories.length > 0 ? categories[0].name : "",
        });
        setImage(false);
        toast.success(response.data.message);
        // Refresh menu list in context
        fetchFoods(restaurant._id);
      } else {
        toast.error(response.data.message || "Failed to add food product");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error adding product");
    } finally {
      setLoading(false);
    }
  };

  if (!restaurant) return null;

  return (
    <div className="add-page animate-fade-in">
      <div className="add-container">
        <h3>Add New Dish</h3>
        <p className="subtitle">List a new food product on {restaurant.name}'s menu.</p>
        <hr />

        <form onSubmit={onSubmitHandler} className="flex-col">
          <div className="add-img-upload flex-col">
            <p className="field-label">Upload Product Image</p>
            <label htmlFor="image" className="upload-area-label">
              {image ? (
                <img src={URL.createObjectURL(image)} alt="Preview" className="image-preview" />
              ) : (
                <div className="upload-placeholder">
                  <i className="fas fa-cloud-upload-alt upload-icon"></i>
                  <span>Choose Image File</span>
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

          <div className="add-product-name flex-col">
            <label htmlFor="name">Product Name</label>
            <input
              onChange={onChangeHandler}
              value={data.name}
              type="text"
              name="name"
              id="name"
              placeholder="e.g. Garlic Parmesan Wings"
              required
            />
          </div>

          <div className="add-product-description flex-col">
            <label htmlFor="description">Product Description</label>
            <textarea
              onChange={onChangeHandler}
              value={data.description}
              name="description"
              id="description"
              rows="4"
              placeholder="Describe ingredients, size, spice levels, etc."
              required
            ></textarea>
          </div>

          <div className="add-category-price">
            <div className="add-category flex-col">
              <label htmlFor="category">Product Category</label>
              <select
                name="category"
                id="category"
                required
                onChange={onChangeHandler}
                value={data.category}
              >
                {categories.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="add-price flex-col">
              <label htmlFor="price">Product Price ($)</label>
              <input
                onChange={onChangeHandler}
                value={data.price}
                type="Number"
                name="price"
                id="price"
                placeholder="12.99"
                required
                step="0.01"
              />
            </div>
          </div>

          <button type="submit" className="add-btn" disabled={loading}>
            {loading ? (
              <span><i className="fas fa-spinner fa-spin"></i> Adding Item...</span>
            ) : (
              "ADD PRODUCT"
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Add;
