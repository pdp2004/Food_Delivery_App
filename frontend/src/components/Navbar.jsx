/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect, useContext } from "react";
import { Link, useLocation } from "react-router-dom";
import { StoreContext } from "../context/StoreContext";
import "./Navbar.css";

const Navbar = () => {
  const location = useLocation();

  const { cartItems = {}, setShowLogin, user } = useContext(StoreContext);

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Handle clicking the cart when logged out
  const handleCartClick = (e) => {
    if (!user) {
      e.preventDefault();
      setIsMenuOpen(false);
      setShowLogin(true);
    }
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Prevent body scrolling when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  // Calculate cart item count
  const cartCount = Object.values(cartItems).reduce(
    (total, count) => total + Number(count || 0),
    0
  );

  const path = location.pathname;

  // Active navigation style
  const isActive = (route) => {
    if (route === "/") {
      return path === "/"
        ? { fontWeight: "700", color: "#e23744" }
        : {};
    }

    if (route === "/restaurants") {
      return path === "/restaurants" || path.startsWith("/restaurant/")
        ? { fontWeight: "700", color: "#e23744" }
        : {};
    }

    return path === route
      ? { fontWeight: "700", color: "#e23744" }
      : {};
  };

  // Open login
  const handleLogin = () => {
    setIsMenuOpen(false);
    setShowLogin(true);
  };

  return (
    <>
      {/* ================= NAVBAR ================= */}
      <nav className="navbar">
        <div className="nav-container">

          {/* Logo */}
          <Link to="/" className="logo">
            <i className="fas fa-utensils"></i>
            FoodDash
          </Link>

          {/* ================= DESKTOP NAV ================= */}
          <ul className="nav-links">

            {/* Home */}
            <li>
              <Link to="/" style={isActive("/")}>
                Home
              </Link>
            </li>

            {/* Restaurants */}
            <li>
              <Link
                to="/restaurants"
                style={isActive("/restaurants")}
              >
                Restaurants
              </Link>
            </li>

            {/* Foods */}
            <li>
              <Link
                to="/foods"
                style={isActive("/foods")}
              >
                Foods
              </Link>
            </li>

            {/* Orders */}
            {user && (
              <li>
                <Link to="/orders" style={isActive("/orders")}>
                  Orders
                </Link>
              </li>
            )}

            {/* Cart */}
            <li className="cart-link-container">
              <Link to="/cart" className="cart-icon" onClick={handleCartClick}>
                <i className="fas fa-shopping-cart"></i>
                Cart

                {cartCount > 0 && (
                  <span className="cart-badge">
                    {cartCount}
                  </span>
                )}
              </Link>
            </li>

            {/* Profile / Login */}
            {user ? (
              <li>
                <Link
                  to="/profile"
                  className="profile-icon"
                  style={isActive("/profile")}
                >
                  <i className="fas fa-user"></i>
                  Profile
                </Link>
              </li>
            ) : (
              <li>
                <button
                  type="button"
                  onClick={handleLogin}
                  className="btn-primary"
                >
                  Login
                </button>
              </li>
            )}
          </ul>

          {/* ================= MOBILE MENU BUTTON ================= */}
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setIsMenuOpen(true)}
            aria-label="Open menu"
          >
            <i className="fas fa-bars"></i>
          </button>
        </div>
      </nav>

      {/* ================= MOBILE SIDE MENU ================= */}
      <div className={`side-menu ${isMenuOpen ? "open" : ""}`}>

        {/* Header */}
        <div className="side-menu-header">
          <Link
            to="/"
            className="logo"
            onClick={() => setIsMenuOpen(false)}
          >
            <i className="fas fa-utensils"></i>
            FoodDash
          </Link>

          <button
            type="button"
            className="close-btn"
            onClick={() => setIsMenuOpen(false)}
            aria-label="Close menu"
          >
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Mobile Links */}
        <ul className="side-nav-links">

          {/* Home */}
          <li>
            <Link
              to="/"
              style={isActive("/")}
              onClick={() => setIsMenuOpen(false)}
            >
              <i className="fas fa-home"></i>
              Home
            </Link>
          </li>

          {/* Restaurants */}
          <li>
            <Link
              to="/restaurants"
              style={isActive("/restaurants")}
              onClick={() => setIsMenuOpen(false)}
            >
              <i className="fas fa-store"></i>
              Restaurants
            </Link>
          </li>

          {/* Foods */}
          <li>
            <Link
              to="/foods"
              style={isActive("/foods")}
              onClick={() => setIsMenuOpen(false)}
            >
              <i className="fas fa-hamburger"></i>
              Foods
            </Link>
          </li>

          {/* Orders */}
          {user && (
            <li>
              <Link
                to="/orders"
                style={isActive("/orders")}
                onClick={() => setIsMenuOpen(false)}
              >
                <i className="fas fa-receipt"></i>
                Orders
              </Link>
            </li>
          )}

          {/* Cart */}
          <li>
            <Link
              to="/cart"
              className="mobile-cart-link"
              onClick={handleCartClick}
            >
              <span>
                <i className="fas fa-shopping-cart"></i>
                Cart
              </span>

              {cartCount > 0 && (
                <span className="cart-badge-mobile">
                  {cartCount}
                </span>
              )}
            </Link>
          </li>

          {/* Profile */}
          {user ? (
            <li>
              <Link
                to="/profile"
                style={isActive("/profile")}
                onClick={() => setIsMenuOpen(false)}
              >
                <i className="fas fa-user"></i>
                Profile
              </Link>
            </li>
          ) : (
            /* Login */
            <li style={{ marginTop: "20px" }}>
              <button
                type="button"
                className="btn-primary mobile-login-btn"
                onClick={handleLogin}
              >
                <i className="fas fa-sign-in-alt"></i>
                Login
              </button>
            </li>
          )}
        </ul>
      </div>

      {/* ================= BACKDROP ================= */}
      {isMenuOpen && (
        <div
          className="backdrop"
          onClick={() => setIsMenuOpen(false)}
          aria-hidden="true"
        ></div>
      )}
    </>
  );
};

export default Navbar;
