import React, { useState, useContext, useEffect } from "react";
import "./Login.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const { url, token, setToken, setUser, fetchRestaurant } = useContext(StoreContext);
  
  const [currState, setCurrState] = useState("Login");
  const [data, setData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      let response;
      if (currState === "Login") {
        response = await axios.post(`${url}/api/auth/login`, {
          email: data.email,
          password: data.password,
        });
      } else {
        response = await axios.post(`${url}/api/auth/register`, {
          name: data.name,
          email: data.email,
          password: data.password,
          role: "Seller", // Automatically assign Seller role
        });
      }

      if (response.data.token) {
        const userRole = response.data.user?.role?.toLowerCase() || 'seller';
        if (userRole === "owner" || userRole === "seller" || userRole === "admin") {
          const userToken = response.data.token;
          const userData = response.data.user;

          localStorage.setItem("providerToken", userToken);
          localStorage.setItem("providerUser", JSON.stringify(userData));

          setToken(userToken);
          setUser(userData);
          toast.success(currState === "Login" ? "Logged in successfully" : "Registered successfully");
          
          // Fetch their restaurant profile to see where to redirect
          const rest = await fetchRestaurant(userToken);
          if (rest) {
            navigate("/dashboard");
          } else {
            navigate("/register-restaurant");
          }
        } else {
          toast.error("Unauthorized: Access restricted to Restaurant Partners.");
        }
      } else {
        toast.error("Authentication failed");
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.msg || error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // Redirect if already logged in
  useEffect(() => {
    if (token) {
      fetchRestaurant(token).then((rest) => {
        if (rest) {
          navigate("/dashboard");
        } else {
          navigate("/register-restaurant");
        }
      });
    }
  }, [token, fetchRestaurant, navigate]);

  return (
    <div className="login-page">
      <div className="login-box animate-fade-in">
        <div className="login-header">
          <i className="fas fa-utensils logo-icon"></i>
          <h2>FoodDash Partner</h2>
          <p>{currState === "Login" ? "Manage your restaurant and orders" : "Become a restaurant partner"}</p>
        </div>

        <form onSubmit={onSubmitHandler} className="login-form">
          {currState === "Sign Up" && (
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <div className="input-wrapper">
                <i className="fas fa-user input-icon"></i>
                <input
                  type="text"
                  name="name"
                  id="name"
                  onChange={onChangeHandler}
                  value={data.name}
                  placeholder="John Doe"
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-wrapper">
              <i className="fas fa-envelope input-icon"></i>
              <input
                type="email"
                name="email"
                id="email"
                onChange={onChangeHandler}
                value={data.email}
                placeholder="partner@example.com"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <i className="fas fa-lock input-icon"></i>
              <input
                type="password"
                name="password"
                id="password"
                onChange={onChangeHandler}
                value={data.password}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading ? (
              <span className="spinner"><i className="fas fa-spinner fa-spin"></i> Processing...</span>
            ) : (
              currState
            )}
          </button>
        </form>

        <div className="login-footer">
          {currState === "Login" ? (
            <p>
              New partner?{" "}
              <span className="switch-link" onClick={() => setCurrState("Sign Up")}>
                Create an account
              </span>
            </p>
          ) : (
            <p>
              Already registered?{" "}
              <span className="switch-link" onClick={() => setCurrState("Login")}>
                Login here
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;
