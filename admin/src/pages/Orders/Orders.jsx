import { useState, useEffect, useContext, useCallback } from "react";
import "./Orders.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { io } from "socket.io-client";
import LiveOrderTracker from "../../components/LiveOrderTracker";

const Orders = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [orders, setOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchAllOrder = useCallback(async () => {
    const response = await axios.get(url + "/api/orders/list", {
      headers: { token },
    });
    if (response.data.success) {
      setOrders(response.data.data);
    }
  }, [url, token]);

  const statusHandler = async (event, orderId) => {
    const response = await axios.post(
      url + "/api/orders/status",
      {
        orderId,
        status: event.target.value,
      },
      { headers: { token } }
    );
    if (response.data.success) {
      toast.success(response.data.message);
      await fetchAllOrder();
    } else {
      toast.error(response.data.message);
    }
  };

  useEffect(() => {
    if (!token || !admin) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    fetchAllOrder();

    // Setup Socket.io tracking for admin
    const socket = io(url);

    socket.on("connect", () => {
      console.log("Connected to admin orders tracking server");
    });

    socket.on("newOrder", (newOrder) => {
      console.log("New order received in admin:", newOrder);
      setOrders((prevOrders) => {
        if (prevOrders.some(order => order._id === newOrder._id)) {
          return prevOrders;
        }
        return [newOrder, ...prevOrders];
      });
      toast.info("🔔 New order has been placed!");
    });

    socket.on("statusUpdate", (data) => {
      console.log("Real-time status updated in admin:", data);
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === data.orderId ? { ...order, status: data.status } : order
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [admin, token, url, navigate, fetchAllOrder]);

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending": return "pending";
      case "Accepted": return "accepted";
      case "Preparing": return "preparing";
      case "Ready for Pickup": return "ready";
      case "Out for Delivery": return "delivery";
      case "Delivered": return "delivered";
      case "Cancelled": return "cancelled";
      default: return "";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending": return "fas fa-clock";
      case "Accepted": return "fas fa-check";
      case "Preparing": return "fas fa-utensils";
      case "Ready for Pickup": return "fas fa-people-carry";
      case "Out for Delivery": return "fas fa-shipping-fast";
      case "Delivered": return "fas fa-check-circle";
      case "Cancelled": return "fas fa-times-circle";
      default: return "fas fa-box";
    }
  };

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const customer = `${o.address?.firstName || ""} ${o.address?.lastName || ""}`.toLowerCase();
    const id = o._id.toLowerCase();
    return customer.includes(q) || id.includes(q) || (o.status && o.status.toLowerCase().includes(q));
  });

  return (
    <div className="order">
      <div className="order-container">
        <div className="order-header-row flex-row justify-content-between align-items-center mb-4">
          <h3>Live Order Command Center</h3>
          <div className="admin-search-wrapper" style={{ width: "300px" }}>
            <input
              type="text"
              className="admin-search-input"
              placeholder="Search by ID, customer or status..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: "100%",
                padding: "8px 14px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                outline: "none"
              }}
            />
          </div>
        </div>

        <div className="order-list">
          {filteredOrders.length === 0 ? (
            <div className="list-empty">No orders found matching criteria.</div>
          ) : (
            filteredOrders.map((order, index) => (
              <div key={index} className={`order-item ${getStatusClass(order.status)}`}>
                <div className="order-icon-wrapper">
                  <i className={getStatusIcon(order.status)}></i>
                </div>
                <div className="order-item-details">
                  <p className="order-item-food">
                    {order.items.map((item, index) => {
                      if (index === order.items.length - 1) {
                        return item.name + " x " + item.quantity;
                      } else {
                        return item.name + " x " + item.quantity + ", ";
                      }
                    })}
                  </p>
                  <p className="order-item-name">
                    <i className="fas fa-user-circle"></i>
                    {order.address.firstName + " " + order.address.lastName}
                  </p>
                  <div className="order-item-address">
                    <i className="fas fa-map-marker-alt" style={{ marginTop: '3px' }}></i>
                    <div>
                      <p>{order.address.street},</p>
                      <p>
                        {order.address.city +
                          ", " +
                          order.address.state +
                          ", " +
                          order.address.country +
                          ", " +
                          order.address.zipcode}
                      </p>
                    </div>
                  </div>
                  <p className="order-item-phone">
                    <i className="fas fa-phone-alt"></i>
                    {order.address.phone}
                  </p>
                </div>
                <p className="order-item-count">Items: {order.items.length}</p>
                <p className="order-item-price">${Number(order.amount).toFixed(2)}</p>
                
                <div className="admin-actions-column flex-col gap-2">
                  <button 
                    className="btn-admin-track" 
                    onClick={() => setSelectedOrderId(order._id)}
                    style={{
                      background: "linear-gradient(135deg, #ef4444, #dc2626)",
                      color: "#fff",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "8px",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      justifyContent: "center"
                    }}
                  >
                    <i className="fas fa-satellite-dish"></i> Track Map
                  </button>

                  <select
                    className={`order-status-select ${getStatusClass(order.status)}`}
                    onChange={(event) => statusHandler(event, order._id)}
                    value={order.status}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Preparing">Preparing</option>
                    <option value="Ready for Pickup">Ready for Pickup</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {selectedOrderId && (
        <LiveOrderTracker
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          url={url}
        />
      )}
    </div>
  );
};

export default Orders;

