import { useContext, useEffect } from "react";
import "./Login.css";
import { useState } from "react";
import { toast } from "react-toastify";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import {useNavigate } from "react-router-dom";

const Login = ({ url }) => {
  const navigate=useNavigate();
  const {admin,setAdmin,token, setToken } = useContext(StoreContext);
  const [data, setData] = useState({
    email: "",
    password: "",
  });
  const onChangeHandler = (event) => {
    const name = event.target.name;
    const value = event.target.value;
    setData((data) => ({ ...data, [name]: value }));
  };
  const onLogin = async (event) => {
    event.preventDefault();
    try {
      const response = await axios.post(url + "/api/auth/login", data);
      const { token, user } = response.data;
      const role = user?.role?.toLowerCase();
      if (role === "admin" || role === "owner") {
        setToken(token);
        setAdmin(true);
        localStorage.setItem("token", token);
        localStorage.setItem("admin", "true");
        toast.success("Login Successfully");
        navigate("/dashboard");
      } else {
        toast.error("You are not an admin");
      }
    } catch (error) {
      toast.error(error.response?.data?.msg || error.response?.data?.message || "Login failed");
    }
  };
  useEffect(()=>{
    if(admin && token){
       navigate("/dashboard");
    }
  },[admin, token, navigate])
  return (
    <div className="login-popup">
      <form onSubmit={onLogin} className="login-popup-container">
        <div className="login-popup-title">
          <h2>Login</h2>
        </div>
        <div className="login-popup-inputs">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            name="email"
            onChange={onChangeHandler}
            value={data.email}
            type="email"
            placeholder="admin@example.com"
            required
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            onChange={onChangeHandler}
            value={data.password}
            type="password"
            placeholder="••••••••"
            required
          />
        </div>
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default Login;
