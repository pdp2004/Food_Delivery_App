import { useContext, useEffect, useState, useCallback } from "react";
import "./Dashboard.css";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate, Link } from "react-router-dom";
import { io } from "socket.io-client";
import { toast } from "react-toastify";

const Dashboard = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);

  const [restaurants, setRestaurants] = useState([]);
  const [foods, setFoods] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch Restaurants
      const restResponse = await axios.get(`${url}/api/restaurants`);
      if (Array.isArray(restResponse.data)) {
        setRestaurants(restResponse.data);
      } else if (restResponse.data.success) {
        setRestaurants(restResponse.data.data || []);
      }

      // Fetch Foods
      const foodResponse = await axios.get(`${url}/api/food/list`);
      if (foodResponse.data.success) {
        setFoods(foodResponse.data.data);
      }

      // Fetch Orders
      const orderResponse = await axios.get(`${url}/api/orders/list`, {
        headers: { token }
      });
      if (orderResponse.data.success) {
        setOrders(orderResponse.data.data);
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [token, url]);

  useEffect(() => {
    if (!token || !admin) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }

    fetchDashboardData();

    // Setup Socket.io tracking for real-time dashboard updates
    const socket = io(url);

    socket.on("connect", () => {
      console.log("Connected to admin dashboard socket server");
    });

    socket.on("newOrder", (newOrder) => {
      console.log("New order received in dashboard:", newOrder);
      setOrders((prevOrders) => {
        if (prevOrders.some(order => order._id === newOrder._id)) {
          return prevOrders;
        }
        return [newOrder, ...prevOrders];
      });
      toast.info("🔔 New order has been placed!");
    });

    socket.on("statusUpdate", (data) => {
      console.log("Real-time status updated in dashboard:", data);
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === data.orderId ? { ...order, status: data.status } : order
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [admin, token, url, fetchDashboardData, navigate]);

  // Calculations
  const totalRestaurants = restaurants.length;
  const totalFoods = foods.length;
  const totalOrders = orders.length;
  const totalRevenue = orders
    .filter(order => order.payment === true)
    .reduce((sum, order) => sum + Number(order.amount), 0);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <i className="fas fa-spinner fa-spin loading-icon"></i>
        <p>Loading Dashboard Analytics...</p>
      </div>
    );
  }

  return (
    <div className="dashboard animate-fade-in">
      <div className="dashboard-header">
        <h2>Admin Dashboard</h2>
        <p className="subtitle">System overview, metrics, and operations management.</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon bg-orange">
            <i className="fas fa-store"></i>
          </div>
          <div className="stat-info">
            <p className="stat-label">Restaurants</p>
            <h3>{totalRestaurants}</h3>
          </div>
          <Link to="/list" className="stat-link">View List <i className="fas fa-arrow-right"></i></Link>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-purple">
            <i className="fas fa-hamburger"></i>
          </div>
          <div className="stat-info">
            <p className="stat-label">Dishes Listed</p>
            <h3>{totalFoods}</h3>
          </div>
          <Link to="/list" className="stat-link">Manage Menu <i className="fas fa-arrow-right"></i></Link>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-green">
            <i className="fas fa-shopping-cart"></i>
          </div>
          <div className="stat-info">
            <p className="stat-label">Total Orders</p>
            <h3>{totalOrders}</h3>
          </div>
          <Link to="/orders" className="stat-link">View Orders <i className="fas fa-arrow-right"></i></Link>
        </div>

        <div className="stat-card">
          <div className="stat-icon bg-blue">
            <i className="fas fa-wallet"></i>
          </div>
          <div className="stat-info">
            <p className="stat-label">Gross Revenue</p>
            <h3>${totalRevenue.toFixed(2)}</h3>
          </div>
          <span className="stat-hint">Paid transactions only</span>
        </div>
      </div>

      <div className="dashboard-panels-container">
        <div className="dashboard-panel recent-orders-panel">
          <div className="panel-header">
            <h4>Recent Operations</h4>
            <Link to="/orders" className="view-all-link">Manage All <i className="fas fa-arrow-right"></i></Link>
          </div>
          <hr />
          {orders.length === 0 ? (
            <p className="no-data-text">No active orders placed.</p>
          ) : (
            <div className="recent-orders-list">
              {orders.slice(0, 5).map((order, idx) => (
                <div key={idx} className="recent-order-item">
                  <div className="order-main">
                    <p className="order-customer">
                      {order.address.firstName} {order.address.lastName}
                    </p>
                    <p className="order-items-summary">
                      {order.items.map(item => `${item.name} x${item.quantity}`).join(", ")}
                    </p>
                  </div>
                  <div className="order-meta">
                    <p className="order-price">${Number(order.amount).toFixed(2)}</p>
                    <span className={`status-badge ${order.status.toLowerCase().replace(/ /g, "-")}`}>
                      {order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dashboard-panel partners-panel">
          <div className="panel-header">
            <h4>Restaurant Partners</h4>
            <span className="partner-count-badge">{totalRestaurants} Active</span>
          </div>
          <hr />
          {restaurants.length === 0 ? (
            <p className="no-data-text">No restaurants registered.</p>
          ) : (
            <div className="partners-list">
              {restaurants.slice(0, 5).map((rest, idx) => (
                <div key={idx} className="partner-item">
                  <div className="partner-img-wrapper">
                    <img
                      src={rest.imageUrl || (rest.image ? `${url}/images/${rest.image}` : "/placeholder-restaurant.jpg")}
                      alt={rest.name}
                      onError={(e) => {
                        e.target.src = "/placeholder-restaurant.jpg";
                      }}
                    />
                  </div>
                  <div className="partner-details">
                    <p className="partner-name">{rest.name}</p>
                    <p className="partner-cuisine">{rest.cuisine}</p>
                  </div>
                  <div className="partner-rating">
                    <i className="fas fa-star text-warning"></i> {rest.rating || "N/A"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
