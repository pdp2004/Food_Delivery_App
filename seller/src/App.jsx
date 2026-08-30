import React, { useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";

import Login from "./pages/Login";
import SalesReport from "./pages/SalesReport";
import SellerProfile from "./pages/SellerProfile";
import Dashboard from "./pages/Dashboard";
import MenuManager from "./pages/MenuManager";
import Orders from "./pages/Orders";
import RestaurantProfile from "./pages/RestaurantProfile";
import RestaurantRegistration from "./pages/RestaurantRegistration";
import MyRestaurants from "./pages/MyRestaurants";

import { StoreContext } from "./context/StoreContext";
import axios from "axios";

axios.defaults.baseURL = "http://localhost:3000";
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem("providerToken") || localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    config.headers.token = token;
  }
  return config;
});

const ProtectedRoute = ({ children }) => {
  const { token } = useContext(StoreContext);
  if (!token) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const { token } = useContext(StoreContext);

  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <ToastContainer position="top-right" autoClose={3000} />
        <Navbar />
        <div className="app-content">
          {token && <Sidebar />}
          <Routes>
            <Route path="/" element={<Login />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/menu"
              element={
                <ProtectedRoute>
                  <MenuManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add"
              element={<Navigate to="/menu?tab=add" replace />}
            />
            <Route
              path="/list"
              element={<Navigate to="/menu?tab=list" replace />}
            />

            <Route
              path="/orders"
              element={
                <ProtectedRoute>
                  <Orders />
                </ProtectedRoute>
              }
            />

            <Route
              path="/analytics"
              element={
                <ProtectedRoute>
                  <SalesReport />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sales-report"
              element={<Navigate to="/analytics" replace />}
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <SellerProfile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/restaurant-profile"
              element={
                <ProtectedRoute>
                  <RestaurantProfile />
                </ProtectedRoute>
              }
            />
            <Route
              path="/register-restaurant"
              element={
                <ProtectedRoute>
                  <RestaurantRegistration />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-restaurants"
              element={
                <ProtectedRoute>
                  <MyRestaurants />
                </ProtectedRoute>
              }
            />
            <Route
              path="/restaurant"
              element={<Navigate to="/restaurant-profile" replace />}
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
