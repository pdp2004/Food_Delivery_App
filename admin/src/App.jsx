import { useContext } from "react";
import Navbar from "./components/Navbar/Navbar";
import Sidebar from "./components/Sidebar/Sidebar";
import { Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard/Dashboard";
import Users from "./pages/Users/Users";
import Restaurants from "./pages/Restaurants/Restaurants";
import Categories from "./pages/Categories/Categories";
import Coupons from "./pages/Coupons/Coupons";
import Add from "./pages/Add/Add";
import List from "./pages/List/List";
import Orders from "./pages/Orders/Orders";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Login from "./components/Login/Login";
import { StoreContext } from "./context/StoreContext";

import axios from "axios";

axios.defaults.baseURL = "http://localhost:3000";
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.token = token;
  }
  return config;
});

const App = () => {
  const url = "http://localhost:3000";
  const { token } = useContext(StoreContext);

  return (
    <div className="app-wrapper">
      <ToastContainer />
      <Navbar />
      <div className="app-content">
        {token && <Sidebar />}
        <Routes>
          <Route path="/" element={<Login url={url}/>} />
          <Route path="/dashboard" element={<Dashboard url={url}/>} />
          <Route path="/users" element={<Users url={url}/>} />
          <Route path="/restaurants" element={<Restaurants url={url}/>} />
          <Route path="/categories" element={<Categories url={url}/>} />
          <Route path="/coupons" element={<Coupons url={url}/>} />
          <Route path="/add" element={<Add url={url}/>} />
          <Route path="/list" element={<List url={url}/>} />
          <Route path="/orders" element={<Orders url={url}/>} />
        </Routes>
      </div>
    </div>
  );
};

export default App;
