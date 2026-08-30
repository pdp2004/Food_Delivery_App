import { useEffect, useContext, useCallback, useState } from "react";
import "./Orders.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate, useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import LiveOrderTracker from "../components/LiveOrderTracker";

const Orders = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { url, token, user, orders, setOrders } = useContext(StoreContext);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const initialStatusParam = searchParams.get("status") || "all";
  const [activeTab, setActiveTab] = useState(
    initialStatusParam.toLowerCase() === "pending" ? "new" : "all"
  );

  const fetchAllOrders = useCallback(async () => {
    if (!token) return;
    try {
      const response = await axios.get(
        `${url}/api/orders/owner`,
        { headers: { token } }
      );
      if (response.data.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  }, [url, token, setOrders]);

  const statusHandler = async (event, orderId) => {
    const newStatus = typeof event === 'string' ? event : event.target.value;
    try {
      const response = await axios.post(
        `${url}/api/orders/status`,
        {
          orderId,
          status: newStatus,
        },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success(`Order status changed to ${newStatus}`);
        await fetchAllOrders();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating order status");
    }
  };

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    fetchAllOrders();

    const socket = io(url);

    socket.on("connect", () => {
      console.log("Connected to seller orders tracking server");
    });

    socket.on("newOrder", (newOrder) => {
      setOrders((prevOrders) => {
        if (prevOrders.some(order => order._id === newOrder._id)) {
          return prevOrders;
        }
        return [newOrder, ...prevOrders];
      });
      toast.info("🔔 New order has been placed!");
    });

    socket.on("statusUpdate", (data) => {
      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === data.orderId ? { ...order, status: data.status } : order
        )
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [token, url, navigate, fetchAllOrders, setOrders]);

  const getStatusClass = (status) => {
    switch (status) {
      case "Pending":
      case "Food Processing": return "pending";
      case "Accepted": return "accepted";
      case "Preparing": return "preparing";
      case "Ready for Pickup":
      case "Out for Delivery": return "delivery";
      case "Delivered": return "delivered";
      case "Cancelled": return "cancelled";
      default: return "";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Pending":
      case "Food Processing": return "fas fa-clock";
      case "Accepted": return "fas fa-check";
      case "Preparing": return "fas fa-utensils";
      case "Ready for Pickup":
      case "Out for Delivery": return "fas fa-shipping-fast";
      case "Delivered": return "fas fa-check-circle";
      case "Cancelled": return "fas fa-times-circle";
      default: return "fas fa-box";
    }
  };

  const newOrdersList = orders.filter((o) => o.status === "Pending" || o.status === "Food Processing");
  const acceptedOrdersList = orders.filter((o) => o.status === "Accepted");
  const preparingOrdersList = orders.filter((o) => o.status === "Preparing");
  const deliveryOrdersList = orders.filter((o) => o.status === "Out for Delivery" || o.status === "Ready for Pickup");
  const historyOrdersList = orders.filter((o) => o.status === "Delivered" || o.status === "Cancelled");

  let filteredOrders = orders;
  if (activeTab === "new") filteredOrders = newOrdersList;
  else if (activeTab === "accepted") filteredOrders = acceptedOrdersList;
  else if (activeTab === "preparing") filteredOrders = preparingOrdersList;
  else if (activeTab === "delivery") filteredOrders = deliveryOrdersList;
  else if (activeTab === "history") filteredOrders = historyOrdersList;

  return (
    <div className="order-page animate-fade-in">
      <div className="order-container">
        <div className="order-header flex-row">
          <div>
            <h3>Order Management Pipeline</h3>
            <p className="subtitle">Track and process orders through every stage for {user?.name || "Seller"}.</p>
          </div>
        </div>

        <div className="order-tabs-bar">
          <button
            className={`order-tab-btn ${activeTab === "all" ? "active" : ""}`}
            onClick={() => setActiveTab("all")}
          >
            All Orders <span className="tab-badge">{orders.length}</span>
          </button>
          <button
            className={`order-tab-btn ${activeTab === "new" ? "active" : ""}`}
            onClick={() => setActiveTab("new")}
          >
            New Orders <span className="tab-badge bg-amber">{newOrdersList.length}</span>
          </button>
          <button
            className={`order-tab-btn ${activeTab === "accepted" ? "active" : ""}`}
            onClick={() => setActiveTab("accepted")}
          >
            Accepted <span className="tab-badge bg-blue">{acceptedOrdersList.length}</span>
          </button>
          <button
            className={`order-tab-btn ${activeTab === "preparing" ? "active" : ""}`}
            onClick={() => setActiveTab("preparing")}
          >
            Preparing <span className="tab-badge bg-purple">{preparingOrdersList.length}</span>
          </button>
          <button
            className={`order-tab-btn ${activeTab === "delivery" ? "active" : ""}`}
            onClick={() => setActiveTab("delivery")}
          >
            Out for Delivery <span className="tab-badge bg-teal">{deliveryOrdersList.length}</span>
          </button>
          <button
            className={`order-tab-btn ${activeTab === "history" ? "active" : ""}`}
            onClick={() => setActiveTab("history")}
          >
            Order History <span className="tab-badge bg-gray">{historyOrdersList.length}</span>
          </button>
        </div>

        <hr />

        <div className="order-list">
          {filteredOrders.length === 0 ? (
            <div className="list-empty">
              <i className="fas fa-box-open" style={{ fontSize: "2.5rem", marginBottom: "10px", color: "#cbd5e1" }}></i>
              <p>No orders found in this view category.</p>
            </div>
          ) : (
            filteredOrders.map((order, index) => {
              const myItems = order.items || [];

              return (
                <div key={index} className={`order-item ${getStatusClass(order.status)} animate-fade-in`}>
                  <div className="order-icon-wrapper">
                    <i className={getStatusIcon(order.status)}></i>
                  </div>
                  <div className="order-item-details">
                    <div className="order-items-box">
                      <div className="order-meta-header flex-row">
                        <span className="order-id-badge">Order #{order._id.slice(-6).toUpperCase()}</span>
                        <span className="order-date-text">
                          <i className="far fa-clock"></i> {new Date(order.date || Date.now()).toLocaleString()}
                        </span>
                      </div>
                      <p className="order-section-title">Dishes to Prepare:</p>
                      <div className="food-items-flex">
                        {myItems.map((item, idx) => (
                          <span key={idx} className="food-item-badge">
                            {item.name} <strong>x{item.quantity || 1}</strong>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="order-recipient-box">
                      <p className="order-item-name">
                        <i className="fas fa-user-circle"></i>
                        {order.address?.firstName} {order.address?.lastName}
                      </p>
                      <div className="order-item-address">
                        <i className="fas fa-map-marker-alt" style={{ marginTop: "3px" }}></i>
                        <div>
                          <p>{order.address?.street}</p>
                          <p>
                            {order.address?.city}, {order.address?.state}, {order.address?.zipcode}
                          </p>
                        </div>
                      </div>
                      <p className="order-item-phone">
                        <i className="fas fa-phone-alt"></i>
                        {order.address?.phone}
                      </p>
                    </div>
                  </div>

                  <div className="order-summary-box">
                    <p className="order-item-count">Total Items: {myItems.reduce((acc, item) => acc + (item.quantity || 1), 0)}</p>
                    <p className="order-item-price">${Number(order.amount).toFixed(2)}</p>

                    {order.status === "Pending" || order.status === "Food Processing" ? (
                      <div className="order-actions-buttons flex-col">
                        <button className="btn-accept" onClick={() => statusHandler("Accepted", order._id)}>
                          <i className="fas fa-check"></i> Accept Order
                        </button>
                        <button className="btn-reject" onClick={() => statusHandler("Cancelled", order._id)}>
                          <i className="fas fa-times"></i> Reject
                        </button>
                      </div>
                    ) : (
                      <div className="status-selector-wrapper flex-col gap-2">
                        {order.status === "Accepted" && (
                          <button className="btn-action-primary" onClick={() => statusHandler("Preparing", order._id)}>
                            <i className="fas fa-utensils"></i> Start Cooking
                          </button>
                        )}
                        {order.status === "Preparing" && (
                          <button className="btn-action-primary" onClick={() => statusHandler("Out for Delivery", order._id)}>
                            <i className="fas fa-motorcycle"></i> Dispatch Rider
                          </button>
                        )}
                        {order.status === "Out for Delivery" && (
                          <>
                            <button className="btn-action-map" onClick={() => setSelectedOrderId(order._id)}>
                              <i className="fas fa-satellite-dish"></i> Live Driver Radar
                            </button>
                            <button className="btn-action-success" onClick={() => statusHandler("Delivered", order._id)}>
                              <i className="fas fa-check-circle"></i> Mark Delivered
                            </button>
                          </>
                        )}
                        <select
                          className={`order-status-select ${getStatusClass(order.status)}`}
                          onChange={(event) => statusHandler(event, order._id)}
                          value={order.status}
                        >
                          <option value="Accepted">Accepted</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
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

