import { useContext, useEffect } from "react";
import "./MyRestaurants.css";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const MyRestaurants = () => {
  const navigate = useNavigate();
  const { url, token, restaurants, restaurant, selectRestaurant } = useContext(StoreContext);

  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [token, navigate]);

  const handleSelect = (id) => {
    selectRestaurant(id);
    navigate("/dashboard");
  };

  return (
    <div className="my-restaurants animate-fade-in">
      <div className="my-restaurants-header flex-row">
        <div>
          <h3>My Restaurants</h3>
          <p className="subtitle">Select a restaurant to manage menu, active orders, and sales analytics.</p>
        </div>
        <button className="add-restaurant-btn" onClick={() => navigate("/register-restaurant")}>
          <i className="fas fa-plus"></i> Add New Restaurant
        </button>
      </div>
      <hr />

      <div className="restaurants-grid">
        {restaurants.length === 0 ? (
          <div className="list-empty-container">
            <i className="fas fa-store-slash empty-icon"></i>
            <p className="list-empty">No restaurants registered under your account yet.</p>
            <button className="create-first-btn" onClick={() => navigate("/register-restaurant")}>
              Create Your First Restaurant Profile
            </button>
          </div>
        ) : (
          restaurants.map((rest, index) => {
            const isSelected = restaurant && restaurant._id === rest._id;
            return (
              <div key={index} className={`restaurant-card ${isSelected ? "selected" : ""} animate-fade-in`}>
                <div className="card-image-wrapper">
                  <img
                    src={rest.imageUrl || (rest.image ? `${url}/images/${rest.image}` : "/placeholder-restaurant.jpg")}
                    alt={rest.name}
                    onError={(e) => {
                      e.target.src = "/placeholder-restaurant.jpg";
                    }}
                  />
                  {isSelected && <span className="active-badge"><i className="fas fa-check-circle"></i> Active</span>}
                </div>
                <div className="card-details">
                  <h4>{rest.name}</h4>
                  <p className="cuisine"><i className="fas fa-utensils"></i> {rest.cuisine}</p>
                  <div className="meta-info flex-row">
                    <span><i className="fas fa-star text-warning"></i> {rest.rating}</span>
                    <span><i className="fas fa-clock"></i> {rest.deliveryTime}</span>
                  </div>
                </div>
                <button
                  className={`manage-btn ${isSelected ? "selected-btn" : ""}`}
                  onClick={() => handleSelect(rest._id)}
                >
                  {isSelected ? "Selected" : "Manage"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MyRestaurants;
