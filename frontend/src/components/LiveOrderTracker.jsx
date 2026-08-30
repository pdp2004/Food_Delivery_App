import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import './LiveOrderTracker.css';

const LiveOrderTracker = ({ orderId, onClose, socketUrl = "http://localhost:3000" }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [driverPos, setDriverPos] = useState(null);
  const [etaMins, setEtaMins] = useState(25);
  const [progressPct, setProgressPct] = useState(0);
  
  const mapRef = useRef(null);
  const leafletMapInstance = useRef(null);
  const driverMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);

  // Fetch initial tracking details
  const fetchTracking = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${socketUrl}/api/orders/track/${orderId}`, {
        headers: { token }
      });
      if (res.data?.success && res.data.data) {
        const o = res.data.data;
        setOrder(o);
        setEtaMins(o.estimatedMinutes || 25);
        if (o.driverLocation) {
          setDriverPos(o.driverLocation);
        }
      }
    } catch (err) {
      console.error("Error loading live tracking:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchTracking();
    }
  }, [orderId]);

  // Real-time Socket.io updates for status & driver GPS
  useEffect(() => {
    if (!orderId) return;

    const socket = io(socketUrl);

    socket.on("connect", () => {
      socket.emit("joinOrder", orderId);
    });

    socket.on("statusUpdate", (data) => {
      if (data.orderId === orderId) {
        setOrder((prev) => prev ? { ...prev, status: data.status, timeline: data.order?.timeline || prev.timeline } : prev);
      }
    });

    socket.on("driverLocationUpdate", (data) => {
      if (data.orderId === orderId) {
        if (data.driverLocation) {
          setDriverPos(data.driverLocation);
        }
        if (data.estimatedMinutes !== undefined) {
          setEtaMins(data.estimatedMinutes);
        }
        if (data.progress !== undefined) {
          setProgressPct(data.progress);
        }
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [orderId, socketUrl]);

  // Leaflet Map Initialization & Reactive Update
  useEffect(() => {
    if (!order || loading || !window.L) return;

    const store = order.storeLocation || { lat: 37.7749, lng: -122.4194, name: "Restaurant" };
    const dest = order.deliveryLocation || { lat: 37.7833, lng: -122.4167 };
    const currentDriver = driverPos || order.driverLocation || store;

    // Create Map if not created yet
    if (!leafletMapInstance.current && mapRef.current) {
      const map = window.L.map(mapRef.current, {
        zoomControl: true,
        scrollWheelZoom: true
      }).setView([store.lat, store.lng], 14);

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      // Store Icon
      const storeIcon = window.L.divIcon({
        className: 'custom-map-pin store-pin',
        html: `<div class="pin-badge store"><i class="fas fa-store"></i></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      window.L.marker([store.lat, store.lng], { icon: storeIcon })
        .addTo(map)
        .bindPopup(`<b>${store.name || 'Restaurant'}</b><br/>Prep Location`);

      // Destination Icon
      const destIcon = window.L.divIcon({
        className: 'custom-map-pin dest-pin',
        html: `<div class="pin-badge dest"><i class="fas fa-house-user"></i></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      window.L.marker([dest.lat, dest.lng], { icon: destIcon })
        .addTo(map)
        .bindPopup(`<b>Delivery Address</b><br/>${order.address?.street || ''}`);

      // Driver Icon
      const driverIcon = window.L.divIcon({
        className: 'custom-map-pin driver-pin',
        html: `<div class="pin-badge driver pulsing-ring"><i class="fas fa-motorcycle"></i></div>`,
        iconSize: [46, 46],
        iconAnchor: [23, 23]
      });

      const driverMarker = window.L.marker([currentDriver.lat, currentDriver.lng], { icon: driverIcon })
        .addTo(map)
        .bindPopup(`<b>${order.driverInfo?.name || 'Rider'}</b><br/>On the way!`);

      driverMarkerRef.current = driverMarker;

      // Draw initial Route Line
      const routePolyline = window.L.polyline(
        [
          [store.lat, store.lng],
          [currentDriver.lat, currentDriver.lng],
          [dest.lat, dest.lng]
        ],
        { color: '#e23744', weight: 4, opacity: 0.8, dashArray: '8, 8' }
      ).addTo(map);

      routePolylineRef.current = routePolyline;

      // Fit map bounds to show store and dest
      const bounds = window.L.latLngBounds([
        [store.lat, store.lng],
        [dest.lat, dest.lng]
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });

      leafletMapInstance.current = map;
    } else if (leafletMapInstance.current && driverMarkerRef.current) {
      // Smoothly update driver pin position
      driverMarkerRef.current.setLatLng([currentDriver.lat, currentDriver.lng]);

      if (routePolylineRef.current) {
        routePolylineRef.current.setLatLngs([
          [store.lat, store.lng],
          [currentDriver.lat, currentDriver.lng],
          [dest.lat, dest.lng]
        ]);
      }
    }

    return () => {
      // keep map instance alive during modal session
    };
  }, [order, loading, driverPos]);

  // Clean map instance on close
  useEffect(() => {
    return () => {
      if (leafletMapInstance.current) {
        leafletMapInstance.current.remove();
        leafletMapInstance.current = null;
      }
    };
  }, []);

  const getStepIndex = (status) => {
    switch (status) {
      case 'Pending':
      case 'Food Processing': return 1;
      case 'Accepted':
      case 'Preparing': return 2;
      case 'Ready for Pickup':
      case 'Out for Delivery': return 3;
      case 'Delivered': return 4;
      default: return 1;
    }
  };

  const currentStepIndex = order ? getStepIndex(order.status) : 1;

  if (loading) {
    return (
      <div className="tracker-modal-overlay">
        <div className="tracker-modal-content text-center py-5">
          <div className="spinner-border text-danger" role="status" style={{ width: '3rem', height: '3rem' }}></div>
          <p className="mt-3 text-muted">Connecting to Live Order Telemetry...</p>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const driver = order.driverInfo || {
    name: "Alex Rivera",
    phone: "+1 (555) 234-5678",
    vehicle: "Honda Super Cub • SF-4092",
    rating: 4.9
  };

  return (
    <div className="tracker-modal-overlay animate-fade-in">
      <div className="tracker-modal-content">
        {/* Header */}
        <div className="tracker-header">
          <div>
            <div className="flex-align gap-2">
              <span className="live-badge-pulse"><i className="fas fa-circle"></i> LIVE TRACKING</span>
              <span className="order-id-code">#{order._id.slice(-6).toUpperCase()}</span>
            </div>
            <h3 className="tracker-title mt-1">{order.items[0]?.restaurantName || order.storeLocation?.name || 'FoodDash Express'}</h3>
          </div>
          <button className="tracker-close-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        {/* Stepper Bar */}
        <div className="tracker-stepper-wrapper">
          <div className="tracker-stepper">
            <div className="stepper-progress-line">
              <div 
                className="stepper-progress-fill" 
                style={{ width: `${((currentStepIndex - 1) / 3) * 100}%` }}
              ></div>
            </div>

            <div className={`step-item ${currentStepIndex >= 1 ? 'completed' : ''} ${currentStepIndex === 1 ? 'active' : ''}`}>
              <div className="step-circle"><i className="fas fa-receipt"></i></div>
              <span className="step-label">Order Placed</span>
            </div>
            <div className={`step-item ${currentStepIndex >= 2 ? 'completed' : ''} ${currentStepIndex === 2 ? 'active' : ''}`}>
              <div className="step-circle"><i className="fas fa-utensils"></i></div>
              <span className="step-label">Kitchen Prep</span>
            </div>
            <div className={`step-item ${currentStepIndex >= 3 ? 'completed' : ''} ${currentStepIndex === 3 ? 'active' : ''}`}>
              <div className="step-circle"><i className="fas fa-motorcycle"></i></div>
              <span className="step-label">On The Way</span>
            </div>
            <div className={`step-item ${currentStepIndex >= 4 ? 'completed' : ''} ${currentStepIndex === 4 ? 'active' : ''}`}>
              <div className="step-circle"><i className="fas fa-check-circle"></i></div>
              <span className="step-label">Delivered</span>
            </div>
          </div>
        </div>

        {/* Status Alert Banner */}
        <div className="tracker-status-banner">
          <div className="status-icon-box">
            {order.status === 'Delivered' ? (
              <i className="fas fa-box-open text-success"></i>
            ) : order.status === 'Out for Delivery' ? (
              <i className="fas fa-shipping-fast text-danger"></i>
            ) : (
              <i className="fas fa-fire text-warning"></i>
            )}
          </div>
          <div className="status-text-content">
            <h4>
              {order.status === 'Delivered' ? 'Order Arrived!' :
               order.status === 'Out for Delivery' ? 'Rider is on the way to your address' :
               order.status === 'Preparing' ? 'Chef is cooking your fresh meal' :
               order.status === 'Accepted' ? 'Order confirmed by restaurant' : 'Order received'}
            </h4>
            <p>
              {order.status === 'Delivered' ? 'Driver delivered your food. Enjoy your meal!' :
               order.status === 'Out for Delivery' ? `Estimated arrival in ~${etaMins} minutes.` :
               'Your order is being handled with care.'}
            </p>
          </div>
          {order.status !== 'Delivered' && (
            <div className="eta-badge-box">
              <span className="eta-time-val">~{etaMins}</span>
              <span className="eta-time-unit">MINS ETA</span>
            </div>
          )}
        </div>

        {/* Map Container */}
        <div className="tracker-map-wrapper">
          <div id="live-map-container" ref={mapRef} className="live-leaflet-map"></div>
        </div>

        {/* Grid Footer (Driver info + Order breakdown) */}
        <div className="tracker-grid-footer">
          {/* Driver Card */}
          <div className="driver-card-box">
            <div className="driver-header flex-row">
              <div className="driver-avatar-wrapper">
                <img src={driver.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"} alt={driver.name} />
                <span className="online-indicator"></span>
              </div>
              <div className="driver-details">
                <h5 className="driver-name">{driver.name}</h5>
                <p className="driver-vehicle"><i className="fas fa-motorcycle"></i> {driver.vehicle}</p>
                <div className="driver-rating"><i className="fas fa-star text-warning"></i> {driver.rating} • Dedicated Delivery Partner</div>
              </div>
            </div>
            <div className="driver-actions mt-3 flex-row gap-2">
              <a href={`tel:${driver.phone}`} className="btn-driver-action call-btn">
                <i className="fas fa-phone-alt"></i> Call Driver
              </a>
              <button className="btn-driver-action msg-btn" onClick={() => alert(`Sending message to ${driver.name}`)}>
                <i className="fas fa-comment-alt"></i> Message
              </button>
            </div>
          </div>

          {/* Items Summary Card */}
          <div className="order-items-summary-box">
            <h5 className="summary-title"><i className="fas fa-shopping-bag"></i> Order Summary</h5>
            <div className="items-mini-list">
              {order.items?.map((item, idx) => (
                <div key={idx} className="item-mini-row flex-row">
                  <span className="item-name-qty">
                    <strong>{item.quantity || 1}x</strong> {item.name}
                  </span>
                  <span className="item-price">${((item.price || 0) * (item.quantity || 1)).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="summary-total-divider"></div>
            <div className="flex-row justify-content-between font-weight-bold">
              <span>Total Paid:</span>
              <span className="text-danger font-bold">${Number(order.amount).toFixed(2)}</span>
            </div>
            <p className="delivery-address-sub mt-2">
              <i className="fas fa-map-marker-alt text-danger"></i> <strong>Deliver to:</strong> {order.address?.street}, {order.address?.city}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LiveOrderTracker;
