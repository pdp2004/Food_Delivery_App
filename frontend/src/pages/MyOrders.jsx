/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
import React, { useContext, useEffect, useState } from "react";
import "./MyOrders.css";
import { StoreContext } from "../context/StoreContext";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import LiveOrderTracker from "../components/LiveOrderTracker";

const MyOrders = () => {
  const navigate = useNavigate();
  const { url, token } = useContext(StoreContext);
  const [data, setData] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const fetchOrders = async () => {
    try {
      const response = await axios.post(
        url + "/api/orders/userorders",
        {},
        { headers: { token, Authorization: `Bearer ${token}` } }
      );
      if (response.data?.success) {
        setData(response.data.data);
      }
    } catch (e) {
      console.error("Error fetching my orders:", e);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOrders();
    }
  }, [token]);

  return (
    <div className="my-orders">
      <h2>Orders</h2>
      <div className="container">
        {data.length === 0 ? (
          <p style={{ textAlign: "center", color: "#868e96", padding: "40px 0" }}>No orders placed yet.</p>
        ) : (
          data.map((order, index) => {
            return (
              <div key={index} className="my-orders-order">
                <span style={{ fontSize: "2rem" }}>📦</span>
                <p>
                  {order.items.map((item, idx) => {
                    if (idx === order.items.length - 1) {
                      return item.name + " X " + item.quantity;
                    } else {
                      return item.name + " X " + item.quantity + ", ";
                    }
                  })}
                </p>
                <p>${Number(order.amount || 0).toFixed(2)}</p>
                <p>items: {order.items.length}</p>
                <p>
                  <span>&#x25cf;</span>
                  <b> {order.status}</b>
                </p>
                <button onClick={() => setSelectedOrderId(order._id)}>Track Order</button>
              </div>
            );
          })
        )}
      </div>

      {selectedOrderId && (
        <LiveOrderTracker
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          socketUrl={url}
        />
      )}
    </div>
  );
};

export default MyOrders;

