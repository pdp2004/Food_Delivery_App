/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useContext, useState, useCallback } from "react";
import "./List.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const List = () => {
  const navigate = useNavigate();
  const { url, token, restaurant, foods, fetchFoods } = useContext(StoreContext);

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/");
    } else if (!restaurant) {
      navigate("/register-restaurant");
    } else {
      fetchFoods(restaurant._id);
    }
  }, [token, restaurant, fetchFoods, navigate]);

  // Fetch categories list
  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(`${url}/api/category/list`);
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  }, [url]);

  useEffect(() => {
    if (token) {
      fetchCategories();
    }
  }, [token, fetchCategories]);

  const removeFood = async (foodId) => {
    if (!window.confirm("Are you sure you want to delete this food item?")) {
      return;
    }
    try {
      const response = await axios.post(
        `${url}/api/food/remove`,
        { id: foodId },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        fetchFoods(restaurant._id);
      } else {
        toast.error(response.data.message || "Failed to remove food item");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error removing item");
    }
  };

  const toggleStockStatus = async (foodId) => {
    try {
      const response = await axios.post(
        `${url}/api/food/toggle-stock`,
        { id: foodId },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        fetchFoods(restaurant._id);
      } else {
        toast.error(response.data.message || "Failed to toggle status");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating stock status");
    }
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setEditName(item.name || "");
    setEditDescription(item.description || "");
    setEditPrice(item.price || "");
    setEditCategory(item.category || "");
    setEditImage(null);
  };

  const closeEditModal = () => {
    setEditingItem(null);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editName.trim() || !editDescription.trim() || !editPrice) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("id", editingItem._id);
      formData.append("name", editName);
      formData.append("description", editDescription);
      formData.append("price", Number(editPrice));
      formData.append("category", editCategory);
      if (editImage) {
        formData.append("image", editImage);
      }

      const response = await axios.post(`${url}/api/food/edit`, formData, {
        headers: { token }
      });

      if (response.data.success) {
        toast.success(response.data.message);
        closeEditModal();
        fetchFoods(restaurant._id);
      } else {
        toast.error(response.data.message || "Failed to update item");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating food item");
    } finally {
      setSaving(false);
    }
  };

  if (!restaurant) return null;

  return (
    <div className="list-page animate-fade-in">
      <div className="list-container">
        <div className="list-header flex-row">
          <div>
            <h3>Menu Items</h3>
            <p className="subtitle">Manage the dishes offered by {restaurant.name}.</p>
          </div>
          <button className="add-item-btn" onClick={() => navigate("/add")}>
            <i className="fas fa-plus"></i> Add New Dish
          </button>
        </div>
        <hr />

        <div className="list-table">
          <div className="list-table-header">
            <b>Image</b>
            <b>Name</b>
            <b>Category</b>
            <b>Price</b>
            <b className="text-center">Stock</b>
            <b className="text-center">Action</b>
          </div>
          {foods.length === 0 ? (
            <div className="list-empty">No products added yet. Click "Add New Dish" to get started.</div>
          ) : (
            foods.map((item, index) => (
              <div key={index} className="list-table-row animate-fade-in">
                <div className="list-img-wrapper">
                  <img
                    src={`${url}/images/${item.image}`}
                    alt={item.name}
                    onError={(e) => {
                      e.target.src = "/placeholder-food.jpg";
                    }}
                  />
                </div>
                <p className="item-name">{item.name}</p>
                <p className="item-category">
                  <span className="category-tag">{item.category}</span>
                </p>
                <p className="item-price">${Number(item.price).toFixed(2)}</p>
                <div className="text-center">
                  <button
                    type="button"
                    className={`stock-toggle-btn ${item.inStock !== false ? "in-stock" : "out-of-stock"}`}
                    onClick={() => toggleStockStatus(item._id)}
                  >
                    {item.inStock !== false ? "In Stock" : "Out of Stock"}
                  </button>
                </div>
                <div className="item-action text-center">
                  <button
                    onClick={() => openEditModal(item)}
                    className="edit-btn"
                    title="Edit Item"
                  >
                    <i className="fas fa-edit edit-icon"></i>
                  </button>
                  <button
                    onClick={() => removeFood(item._id)}
                    className="delete-btn"
                    title="Remove item"
                  >
                    <i className="fas fa-trash remove-icon"></i>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Edit Modal Overlay */}
      {editingItem && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h4>Edit Menu Item</h4>
              <button className="close-modal" onClick={closeEditModal}>&times;</button>
            </div>
            <hr />
            <form onSubmit={handleEditSubmit} className="edit-food-form">
              <div className="form-group flex-col">
                <label>Dish Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group flex-col">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="form-row">
                <div className="form-group flex-col" style={{ flex: 1 }}>
                  <label>Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    required
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group flex-col" style={{ flex: 1 }}>
                  <label>Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group flex-col">
                <label>Replace Image (Optional)</label>
                <input
                  type="file"
                  onChange={(e) => setEditImage(e.target.files[0])}
                />
              </div>

              <div className="form-buttons">
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
                <button type="button" className="cancel-btn" onClick={closeEditModal}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default List;
