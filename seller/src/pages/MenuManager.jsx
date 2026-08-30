import React, { useState, useEffect, useContext, useCallback } from "react";
import "./MenuManager.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate, useSearchParams } from "react-router-dom";

const MenuManager = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { url, token, user, foods, fetchFoods } = useContext(StoreContext);

  // Tab State: 'list' | 'add' | 'categories'
  const initialTab = searchParams.get("tab") || "list";
  const [activeTab, setActiveTab] = useState(initialTab);

  // Edit Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editImage, setEditImage] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Add Food State
  const [addName, setAddName] = useState("");
  const [addDescription, setAddDescription] = useState("");
  const [addPrice, setAddPrice] = useState("");
  const [addCategory, setAddCategory] = useState("Salad");
  const [addImage, setAddImage] = useState(null);
  const [addImagePreview, setAddImagePreview] = useState(null);
  const [addingFood, setAddingFood] = useState(false);

  // Category State
  const [categories, setCategories] = useState([]);
  const [newCatName, setNewCatName] = useState("");
  const [newCatImage, setNewCatImage] = useState(null);
  const [newCatImagePreview, setNewCatImagePreview] = useState(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState("All");

  useEffect(() => {
    if (!token) {
      navigate("/");
    } else {
      fetchFoods(token);
    }
  }, [token, fetchFoods, navigate]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await axios.get(`${url}/api/category/list`);
      if (res.data.success) {
        setCategories(res.data.data);
        if (res.data.data.length > 0 && !addCategory) {
          setAddCategory(res.data.data[0].name);
        }
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  }, [url, addCategory]);

  useEffect(() => {
    if (token) {
      fetchCategories();
    }
  }, [token, fetchCategories]);

  const changeTab = (tabName) => {
    setActiveTab(tabName);
    setSearchParams({ tab: tabName });
  };

  // Add Food Handlers
  const handleAddImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAddImage(file);
      setAddImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAddFoodSubmit = async (e) => {
    e.preventDefault();
    if (!addName.trim() || !addDescription.trim() || !addPrice || !addImage) {
      toast.error("Please fill in all required fields and upload an image.");
      return;
    }

    try {
      setAddingFood(true);
      const formData = new FormData();
      formData.append("name", addName);
      formData.append("description", addDescription);
      formData.append("price", Number(addPrice));
      formData.append("category", addCategory);
      formData.append("image", addImage);

      const response = await axios.post(`${url}/api/food/add`, formData, {
        headers: { token },
      });

      if (response.data.success) {
        toast.success("Food item added successfully!");
        setAddName("");
        setAddDescription("");
        setAddPrice("");
        setAddImage(null);
        setAddImagePreview(null);
        fetchFoods(token);
        changeTab("list");
      } else {
        toast.error(response.data.message || "Failed to add food item");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error adding food item");
    } finally {
      setAddingFood(false);
    }
  };

  // Delete Food Handler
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
        fetchFoods(token);
      } else {
        toast.error(response.data.message || "Failed to remove food item");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error removing item");
    }
  };

  // Toggle Stock Handler
  const toggleStockStatus = async (foodId) => {
    try {
      const response = await axios.post(
        `${url}/api/food/toggle-stock`,
        { id: foodId },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(response.data.message);
        fetchFoods(token);
      } else {
        toast.error(response.data.message || "Failed to toggle stock status");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating stock status");
    }
  };

  // Edit Food Handlers
  const openEditModal = (item) => {
    setEditingItem(item);
    setEditName(item.name || "");
    setEditDescription(item.description || "");
    setEditPrice(item.price || "");
    setEditCategory(item.category || (categories[0]?.name || "Salad"));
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
      setSavingEdit(true);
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
        headers: { token },
      });

      if (response.data.success) {
        toast.success(response.data.message);
        closeEditModal();
        fetchFoods(token);
      } else {
        toast.error(response.data.message || "Failed to update item");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating food item");
    } finally {
      setSavingEdit(false);
    }
  };

  // Category Add Handler
  const handleAddCategorySubmit = async (e) => {
    e.preventDefault();
    if (!newCatName.trim() || !newCatImage) {
      toast.error("Please provide a category name and image");
      return;
    }

    try {
      setAddingCategory(true);
      const formData = new FormData();
      formData.append("name", newCatName);
      formData.append("image", newCatImage);

      const response = await axios.post(`${url}/api/category/add`, formData, {
        headers: { token },
      });

      if (response.data.success) {
        toast.success("Category added successfully!");
        setNewCatName("");
        setNewCatImage(null);
        setNewCatImagePreview(null);
        fetchCategories();
      } else {
        toast.error(response.data.message || "Failed to add category");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error adding category");
    } finally {
      setAddingCategory(false);
    }
  };

  // Filtered foods by category
  const filteredFoods = selectedCategoryFilter === "All"
    ? foods
    : foods.filter((f) => f.category === selectedCategoryFilter);

  return (
    <div className="menu-manager-page animate-fade-in">
      <div className="menu-manager-container">
        <div className="menu-header flex-row">
          <div>
            <h3>Menu & Food Management</h3>
            <p className="subtitle">Add, edit, delete food items, and organize categories directly for {user?.name || "Seller"}.</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="menu-tabs-bar">
          <button
            className={`tab-btn ${activeTab === "list" ? "active" : ""}`}
            onClick={() => changeTab("list")}
          >
            <i className="fas fa-list"></i> All Food Items ({foods.length})
          </button>
          <button
            className={`tab-btn ${activeTab === "add" ? "active" : ""}`}
            onClick={() => changeTab("add")}
          >
            <i className="fas fa-plus-circle"></i> Add Food Item
          </button>
          <button
            className={`tab-btn ${activeTab === "categories" ? "active" : ""}`}
            onClick={() => changeTab("categories")}
          >
            <i className="fas fa-tags"></i> Categories ({categories.length})
          </button>
        </div>

        <hr />

        {/* TAB 1: ALL FOOD ITEMS */}
        {activeTab === "list" && (
          <div className="tab-content animate-fade-in">
            <div className="category-filter-bar">
              <span className="filter-label"><i className="fas fa-filter"></i> Filter:</span>
              <button
                className={`filter-pill ${selectedCategoryFilter === "All" ? "active" : ""}`}
                onClick={() => setSelectedCategoryFilter("All")}
              >
                All ({foods.length})
              </button>
              {categories.map((cat) => {
                const count = foods.filter((f) => f.category === cat.name).length;
                return (
                  <button
                    key={cat._id}
                    className={`filter-pill ${selectedCategoryFilter === cat.name ? "active" : ""}`}
                    onClick={() => setSelectedCategoryFilter(cat.name)}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="list-table">
              <div className="list-table-header">
                <b>Image</b>
                <b>Name & Description</b>
                <b>Category</b>
                <b>Price</b>
                <b className="text-center">Stock Status</b>
                <b className="text-center">Action</b>
              </div>
              {filteredFoods.length === 0 ? (
                <div className="list-empty">
                  No food items found {selectedCategoryFilter !== "All" ? `in category "${selectedCategoryFilter}"` : ""}.
                </div>
              ) : (
                filteredFoods.map((item, index) => (
                  <div key={index} className="list-table-row animate-fade-in">
                    <div className="list-img-wrapper">
                      <img
                        src={item.imageUrl || (item.image ? `${url}/images/${item.image}` : "/placeholder-food.jpg")}
                        alt={item.name}
                        onError={(e) => {
                          e.target.src = "/placeholder-food.jpg";
                        }}
                      />
                    </div>
                    <div>
                      <p className="item-name">{item.name}</p>
                      <p className="item-desc-short">{item.description}</p>
                    </div>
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
                        <i className="fas fa-edit edit-icon"></i> Edit
                      </button>
                      <button
                        onClick={() => removeFood(item._id)}
                        className="delete-btn"
                        title="Remove Item"
                      >
                        <i className="fas fa-trash remove-icon"></i> Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ADD FOOD ITEM */}
        {activeTab === "add" && (
          <div className="tab-content animate-fade-in">
            <form onSubmit={handleAddFoodSubmit} className="add-food-form">
              <div className="form-upload-area flex-col">
                <label>Upload Food Image</label>
                <div className="image-upload-box">
                  {addImagePreview ? (
                    <img src={addImagePreview} alt="Preview" />
                  ) : (
                    <div className="upload-placeholder flex-col">
                      <i className="fas fa-cloud-upload-alt"></i>
                      <span>Click to upload dish picture</span>
                    </div>
                  )}
                  <input
                    type="file"
                    onChange={handleAddImageChange}
                    accept="image/*"
                    required
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group flex-col">
                  <label>Product Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Cheese Pizza"
                    value={addName}
                    onChange={(e) => setAddName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group flex-col">
                  <label>Category</label>
                  <select
                    value={addCategory}
                    onChange={(e) => setAddCategory(e.target.value)}
                    required
                  >
                    {categories.length > 0 ? (
                      categories.map((c) => (
                        <option key={c._id} value={c.name}>
                          {c.name}
                        </option>
                      ))
                    ) : (
                      <>
                        <option value="Salad">Salad</option>
                        <option value="Rolls">Rolls</option>
                        <option value="Deserts">Deserts</option>
                        <option value="Sandwich">Sandwich</option>
                        <option value="Cake">Cake</option>
                        <option value="Pure Veg">Pure Veg</option>
                        <option value="Pasta">Pasta</option>
                        <option value="Noodles">Noodles</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="form-group flex-col">
                  <label>Product Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 12.99"
                    value={addPrice}
                    onChange={(e) => setAddPrice(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group flex-col" style={{ width: "100%" }}>
                <label>Product Description</label>
                <textarea
                  rows="4"
                  placeholder="Write a tasty description of your food dish..."
                  value={addDescription}
                  onChange={(e) => setAddDescription(e.target.value)}
                  required
                ></textarea>
              </div>

              <button type="submit" className="add-submit-btn" disabled={addingFood}>
                {addingFood ? "Adding Dish..." : "ADD FOOD ITEM"}
              </button>
            </form>
          </div>
        )}

        {/* TAB 3: CATEGORIES */}
        {activeTab === "categories" && (
          <div className="tab-content animate-fade-in">
            <div className="categories-layout">
              <div className="categories-list-box">
                <h4>Available Categories</h4>
                <div className="category-cards-grid">
                  {categories.map((cat) => (
                    <div key={cat._id} className="cat-card flex-row">
                      <img
                        src={cat.imageUrl || (cat.image ? `${url}/images/${cat.image}` : "/placeholder-food.jpg")}
                        alt={cat.name}
                        onError={(e) => {
                          e.target.src = "/placeholder-category.jpg";
                        }}
                      />
                      <div className="cat-card-info">
                        <h5>{cat.name}</h5>
                        <p>{foods.filter((f) => f.category === cat.name).length} Dishes</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="add-category-box">
                <h4>Create New Category</h4>
                <form onSubmit={handleAddCategorySubmit} className="cat-form flex-col">
                  <div className="form-group flex-col">
                    <label>Category Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Seafood, Smoothies"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group flex-col">
                    <label>Category Icon/Image</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setNewCatImage(file);
                          setNewCatImagePreview(URL.createObjectURL(file));
                        }
                      }}
                      required
                    />
                    {newCatImagePreview && (
                      <div className="cat-img-preview-box">
                        <img src={newCatImagePreview} alt="Preview" />
                      </div>
                    )}
                  </div>

                  <button type="submit" className="add-cat-btn" disabled={addingCategory}>
                    {addingCategory ? "Creating..." : "Create Category"}
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* EDIT FOOD MODAL */}
      {editingItem && (
        <div className="modal-overlay">
          <div className="modal-content animate-fade-in">
            <div className="modal-header">
              <h4>Edit Food Item</h4>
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
                  accept="image/*"
                />
              </div>

              <div className="form-buttons">
                <button type="submit" className="save-btn" disabled={savingEdit}>
                  {savingEdit ? "Saving Changes..." : "Save Changes"}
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

export default MenuManager;
