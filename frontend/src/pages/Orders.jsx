import { useState, useEffect } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import LiveOrderTracker from '../components/LiveOrderTracker';
import './Orders.css';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const fetchOrders = async (showLoadingSpinner = false) => {
    if (showLoadingSpinner) setLoading(true);
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await axios.post('/api/orders/userorders', {}, {
        headers: { token }
      });
      if (res.data?.success) {
        const mappedOrders = res.data.data.map(order => {
          let storeName = 'FoodDash Kitchen';
          if (order.items && order.items.length > 0) {
            const firstItem = order.items[0];
            if (firstItem.restaurantName || firstItem.ownerName) {
              storeName = firstItem.restaurantName || firstItem.ownerName;
            }
          }
          return {
            _id: order._id,
            restaurantName: storeName,
            placedAt: order.date,
            items: order.items || [],
            deliveryAddress: order.address?.street || 'N/A',
            phone: order.address?.phone || 'N/A',
            paymentMethod: 'Paid Online',
            status: order.status || 'Pending',
            total: order.amount || 0,
          };
        });
        mappedOrders.sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt));
        setOrders(mappedOrders);
      }
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      if (showLoadingSpinner) setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const init = async () => {
      if (active) {
        await fetchOrders(true);
      }
    };
    init();

    // Connect to WebSocket tracking server
    const socket = io("http://localhost:3000");

    socket.on("connect", () => {
      console.log("Connected to order tracking server");
    });

    socket.on("statusUpdate", (data) => {
      if (active) {
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === data.orderId ? { ...order, status: data.status } : order
          )
        );
      }
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, []);

  const getStatusClass = (status) => {
    const map = {
      'Pending': 'status-pending',
      'Food Processing': 'status-pending',
      'Accepted': 'status-confirmed',
      'Confirmed': 'status-confirmed',
      'Preparing': 'status-preparing',
      'Ready for Pickup': 'status-preparing',
      'Out for Delivery': 'status-out-for-delivery',
      'Delivered': 'status-delivered',
      'Cancelled': 'status-cancelled',
    };
    return map[status] || 'status-pending';
  };

  if (loading) {
    return (
      <div className="container text-center" style={{ padding: '80px 0', minHeight: '60vh' }}>
        <i className="fas fa-spinner fa-spin fa-2x text-danger"></i>
        <p style={{ marginTop: '10px', color: '#868e96' }}>Loading your orders...</p>
      </div>
    );
  }

  return (
    <div className="container" style={{ minHeight: '80vh', padding: '40px 20px' }}>
      <h2 className="section-title">Your Orders</h2>

      {orders.length === 0 ? (
        <div className="text-center" style={{ background: '#fff', borderRadius: '16px', padding: '50px 30px', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }}>
          <i className="fas fa-receipt" style={{ fontSize: '3.5rem', color: '#868e96', opacity: 0.3, marginBottom: '16px' }}></i>
          <p style={{ color: '#868e96', fontSize: '1.05rem' }}>You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="order-list">
          {orders.map((order) => (
            <div key={order._id} className="order-card">
              <div className="order-info">
                <h5 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#212529', marginBottom: '6px' }}>
                  {order.restaurantName}
                </h5>
                <div className="sub" style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span>Order ID: <span style={{ fontFamily: 'monospace', color: '#495057' }}>#{order._id.slice(-6).toUpperCase()}</span></span>
                  <span>Date: {new Date(order.placedAt || Date.now()).toLocaleString()}</span>
                  <div style={{ marginTop: '8px', color: '#495057', fontSize: '0.9rem' }}>
                    <strong>Items ordered:</strong>
                    <ul style={{ paddingLeft: '20px', marginTop: '4px', listStyleType: 'circle' }}>
                      {order.items?.map((item, idx) => (
                        <li key={idx}>
                          {item.name} x {item.quantity || 1} (${((item.price || 0) * (item.quantity || 1)).toFixed(2)})
                        </li>
                      ))}
                    </ul>
                  </div>
                  {order.deliveryAddress && (
                    <div style={{ marginTop: '8px', fontSize: '0.9rem', color: '#495057' }}>
                      <strong>Delivery Address:</strong> {order.deliveryAddress}
                    </div>
                  )}
                  {order.phone && (
                    <div style={{ marginTop: '4px', fontSize: '0.9rem', color: '#495057' }}>
                      <strong>Phone Number:</strong> {order.phone}
                    </div>
                  )}
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '100%', gap: '15px' }}>
                <span className={`order-status ${getStatusClass(order.status)}`}>
                  {order.status}
                </span>

                <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#e23744' }}>
                  Total: ${Number(order.total || 0).toFixed(2)}
                </span>

                <button 
                  className="btn-track-order" 
                  onClick={() => setSelectedOrderId(order._id)}
                >
                  <i className="fas fa-map-marked-alt"></i> Track Live Order
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedOrderId && (
        <LiveOrderTracker
          orderId={selectedOrderId}
          onClose={() => setSelectedOrderId(null)}
          socketUrl="http://localhost:3000"
        />
      )}
    </div>
  );
};

export default Orders;
