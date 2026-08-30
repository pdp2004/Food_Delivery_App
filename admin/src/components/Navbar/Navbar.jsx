import { useContext } from "react";
import "./Navbar.css";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";
import { useNavigate, Link } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const { token, setAdmin, setToken } = useContext(StoreContext);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    setToken("");
    setAdmin(false);
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <nav className="navbar">
      {/* Clickable Logo */}
      <Link to="/" className="navbar-logo">
        <i className="fas fa-utensils"></i>
        <h1>FoodDash</h1>
      </Link>

      {/* Navigation Actions */}
      <div className="navbar-actions">
        {token ? (
          <button className="btn logout-btn" onClick={logout}>
            Logout
          </button>
        ) : (
          /* Adjust "/login" to match your actual login route or modal trigger */
          <button className="btn login-btn" onClick={() => navigate("/")}>
            Login
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;