import { useState, useEffect, useContext, useCallback } from "react";
import "./Categories.css";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Categories = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [image, setImage] = useState(false);
  const [name, setName] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${url}/api/category/list`);
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (!token || !admin) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    fetchCategories();
  }, [admin, token, fetchCategories, navigate]);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!image) {
      toast.error("Please upload category image");
      return;
    }
    if (!name.trim()) {
      toast.error("Category name is required");
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", name);
      formData.append("image", image);

      const response = await axios.post(`${url}/api/category/add`, formData, {
        headers: { token }
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setName("");
        setImage(false);
        fetchCategories();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error adding category:", error);
      toast.error("Failed to add category");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCategory = async (id) => {
    if (!window.confirm("Are you sure you want to delete this category?")) {
      return;
    }
    try {
      const res = await axios.delete(`${url}/api/category/${id}`, {
        headers: { token }
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setCategories((prev) => prev.filter((cat) => cat._id !== id));
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      toast.error("Failed to delete category");
    }
  };

  if (loading) {
    return (
      <div className="categories-loading">
        <i className="fas fa-spinner fa-spin loading-icon"></i>
        <p>Loading Food Categories...</p>
      </div>
    );
  }

  return (
    <div className="categories-page animate-fade-in">
      <div className="categories-header">
        <h3>Food Categories</h3>
        <p className="subtitle">Manage main category listings and associated food icons.</p>
      </div>
      <hr />

      <div className="categories-content">
        {/* Add Category Form */}
        <form onSubmit={onSubmitHandler} className="add-category-form">
          <h4>Add New Category</h4>
          <div className="upload-image-box flex-col">
            <p>Upload Category Image</p>
            <label htmlFor="category-image" className="image-upload-label">
              {image ? (
                <img src={URL.createObjectURL(image)} alt="Selected Category" />
              ) : (
                <div className="upload-placeholder">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Select Image File</span>
                </div>
              )}
            </label>
            <input
              onChange={(e) => setImage(e.target.files[0])}
              type="file"
              id="category-image"
              hidden
              required
            />
          </div>
          <div className="form-group flex-col">
            <label>Category Name</label>
            <input
              type="text"
              placeholder="e.g. Desserts, Burgers"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? "Adding..." : "Add Category"}
          </button>
        </form>

        {/* Categories List */}
        <div className="categories-list-container">
          <h4>Active Categories</h4>
          {categories.length === 0 ? (
            <p className="empty-msg">No active categories. Create one to begin.</p>
          ) : (
            <div className="categories-grid">
              {categories.map((cat, index) => (
                <div key={index} className="category-card animate-fade-in">
                  <div className="cat-img-wrapper">
                    <img
                      src={cat.imageUrl || (cat.image ? `${url}/images/${cat.image}` : "/placeholder-food.jpg")}
                      alt={cat.name}
                      onError={(e) => {
                        e.target.src = "/placeholder-food.jpg";
                      }}
                    />
                  </div>
                  <div className="cat-info flex-row">
                    <span>{cat.name}</span>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => deleteCategory(cat._id)}
                      title="Delete category"
                    >
                      <i className="fas fa-trash-alt"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Categories;
