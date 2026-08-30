import React, { useContext } from "react";
import "./Navbar.css";
import { StoreContext } from "../context/StoreContext";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

const Navbar = () => {
  const navigate = useNavigate();
  const { token, logout, user, restaurants, restaurant, selectRestaurant } = useContext(StoreContext);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <i className="fas fa-utensils"></i>
        <h1>FoodDash <span>Seller</span></h1>
      </Link>

      <div className="navbar-actions">
        {token && restaurants.length > 0 && (
          <div className="navbar-restaurant-selector">
            <i className="fas fa-store"></i>
            <select
              value={restaurant ? restaurant._id : ""}
              onChange={(e) => selectRestaurant(e.target.value)}
            >
              {restaurants.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {token && (
          <Link to="/my-restaurants" className="my-restaurants-nav-btn">
            <i className="fas fa-list-ul"></i>
            <span>My Restaurants</span>
          </Link>
        )}
        {token && user && (
          <div className="navbar-user">
            <i className="fas fa-user-circle"></i>
            <span>{user.name}</span>
          </div>
        )}
        {token ? (
          <button className="btn logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        ) : (
          <button className="btn login-btn" onClick={() => navigate("/")}>
            Login
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
