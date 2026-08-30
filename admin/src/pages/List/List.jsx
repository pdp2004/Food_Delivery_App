import { useEffect, useState, useCallback } from "react";
import "./List.css";
import axios from "axios";
import { toast } from "react-toastify";
import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";

const List = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [list, setList] = useState([]);

  const fetchList = useCallback(async () => {
    const response = await axios.get(`${url}/api/food/list`);
    if (response.data.success) {
      setList(response.data.data);
    } else {
      toast.error("Error");
    }
  }, [url]);

  const removeFood = async (foodId) => {
    const response = await axios.post(
      `${url}/api/food/remove`,
      { id: foodId },
      { headers: { token } }
    );
    await fetchList();
    if (response.data.success) {
      toast.success(response.data.message);
    } else {
      toast.error("Error");
    }
  };

  useEffect(() => {
    if (!token || !admin) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    fetchList();
  }, [admin, token, navigate, fetchList]);

  return (
    <div className="list">
      <div className="list-container">
        <h3>All Food Products</h3>
        <div className="list-table">
          <div className="list-table-header">
            <b>Image</b>
            <b>Name</b>
            <b>Restaurant</b>
            <b>Category</b>
            <b>Price</b>
            <b className="text-center">Action</b>
          </div>
          {list.length === 0 ? (
            <div className="list-empty">No products added yet.</div>
          ) : (
            list.map((item, index) => (
              <div key={index} className="list-table-row">
                <div className="list-img-wrapper">
                  <img
                    src={item.imageUrl || (item.image ? `${url}/images/` + item.image : "/placeholder-food.jpg")}
                    alt={item.name}
                    onError={(e) => {
                      e.target.src = "/placeholder-food.jpg";
                    }}
                  />
                </div>
                <p className="item-name">{item.name}</p>
                <p className="item-restaurant">{item.restaurantName || "Global / Seeded"}</p>
                <p className="item-category">{item.category}</p>
                <p className="item-price">${Number(item.price).toFixed(2)}</p>
                <div className="item-action text-center">
                  <i
                    onClick={() => removeFood(item._id)}
                    className="fas fa-trash remove-icon cursor"
                    title="Remove item"
                  ></i>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default List;
