import { useState } from "react";
import "./Add.css";
import axios from "axios";
import { toast } from "react-toastify";
import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Add = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [image, setImage] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
  });

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();

    const rObj = restaurants.find(r => r._id === selectedRestaurant);
    const rName = rObj ? rObj.name : "";

    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", Number(data.price));
    formData.append("category", data.category);
    formData.append("image", image);
    formData.append("restaurantId", selectedRestaurant);
    formData.append("restaurantName", rName);

    const response = await axios.post(`${url}/api/food/add`, formData, { headers: { token } });
    if (response.data.success) {
      setData({
        name: "",
        description: "",
        price: "",
        category: "Salad",
      });
      setImage(false);
      toast.success(response.data.message);
    } else {
      toast.error(response.data.message);
    }
  };

  useEffect(() => {
    if (!token || !admin) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    const fetchRestaurants = async () => {
      try {
        const res = await axios.get(`${url}/api/restaurants`);
        const list = Array.isArray(res.data) ? res.data : (res.data?.data || res.data?.restaurant || []);
        setRestaurants(list);
        if (list.length > 0) {
          setSelectedRestaurant(list[0]._id);
        }
      } catch (error) {
        console.error("Error fetching restaurants for add food:", error);
      }
    };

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
        console.error("Error fetching categories for add food:", error);
      }
    };

    fetchRestaurants();
    fetchCategories();
  }, [admin, token, url, navigate]);

  return (
    <div className="add">
      <div className="add-container">
        <h3>Add Food Product</h3>
        <form onSubmit={onSubmitHandler} className="flex-col">
          <div className="add-img-upload flex-col">
            <p>Upload Product Image</p>
            <label htmlFor="image" className="upload-area-label">
              {image ? (
                <img src={URL.createObjectURL(image)} alt="Preview" />
              ) : (
                <div className="upload-placeholder">
                  <i className="fas fa-cloud-upload-alt"></i>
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
          <div className="add-restaurant flex-col">
            <p>Select Restaurant</p>
            <select
              value={selectedRestaurant}
              onChange={(e) => setSelectedRestaurant(e.target.value)}
              required
            >
              {restaurants.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="add-product-name flex-col">
            <p>Product Name</p>
            <input
              onChange={onChangeHandler}
              value={data.name}
              type="text"
              name="name"
              placeholder="Type name here"
              required
            />
          </div>
          <div className="add-product-description flex-col">
            <p>Product Description</p>
            <textarea
              onChange={onChangeHandler}
              value={data.description}
              name="description"
              rows="5"
              placeholder="Write detailed product description here..."
              required
            ></textarea>
          </div>
          <div className="add-category-price">
            <div className="add-category flex-col">
              <p>Product Category</p>
              <select
                name="category"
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
              <p>Product Price ($)</p>
              <input
                onChange={onChangeHandler}
                value={data.price}
                type="Number"
                name="price"
                placeholder="20"
                required
              />
            </div>
          </div>
          <button type="submit" className="add-btn">
            ADD PRODUCT
          </button>
        </form>
      </div>
    </div>
  );
};

export default Add;
