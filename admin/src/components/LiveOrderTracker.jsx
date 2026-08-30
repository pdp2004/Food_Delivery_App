import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { io } from 'socket.io-client';
import './LiveOrderTracker.css';

const LiveOrderTracker = ({ orderId, onClose, url = "http://localhost:3000" }) => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [driverPos, setDriverPos] = useState(null);
  const [etaMins, setEtaMins] = useState(25);
  
  const mapRef = useRef(null);
  const leafletMapInstance = useRef(null);
  const driverMarkerRef = useRef(null);
  const routePolylineRef = useRef(null);

  const fetchTracking = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const res = await axios.get(`${url}/api/orders/track/${orderId}`, {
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
      console.error("Error loading admin live tracking:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchTracking();
    }
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;

    const socket = io(url);

    socket.on("connect", () => {
      socket.emit("joinOrder", orderId);
    });

    socket.on("statusUpdate", (data) => {
      if (data.orderId === orderId) {
        setOrder((prev) => prev ? { ...prev, status: data.status } : prev);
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
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [orderId, url]);

  useEffect(() => {
    if (!order || loading || !window.L) return;

    const store = order.storeLocation || { lat: 37.7749, lng: -122.4194, name: "Merchant Store" };
    const dest = order.deliveryLocation || { lat: 37.7833, lng: -122.4167 };
    const currentDriver = driverPos || order.driverLocation || store;

    if (!leafletMapInstance.current && mapRef.current) {
      const map = window.L.map(mapRef.current, {
        zoomControl: true,
        scrollWheelZoom: true
      }).setView([store.lat, store.lng], 14);

      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      const storeIcon = window.L.divIcon({
        className: 'custom-map-pin store-pin',
        html: `<div class="pin-badge store"><i class="fas fa-store"></i></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      window.L.marker([store.lat, store.lng], { icon: storeIcon })
        .addTo(map)
        .bindPopup(`<b>${store.name || 'Merchant'}</b><br/>Store Location`);

      const destIcon = window.L.divIcon({
        className: 'custom-map-pin dest-pin',
        html: `<div class="pin-badge dest"><i class="fas fa-house-user"></i></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
      });
      window.L.marker([dest.lat, dest.lng], { icon: destIcon })
        .addTo(map)
        .bindPopup(`<b>Customer Address</b><br/>${order.address?.street || ''}`);

      const driverIcon = window.L.divIcon({
        className: 'custom-map-pin driver-pin',
        html: `<div class="pin-badge driver pulsing-ring"><i class="fas fa-motorcycle"></i></div>`,
        iconSize: [46, 46],
        iconAnchor: [23, 23]
      });

      const driverMarker = window.L.marker([currentDriver.lat, currentDriver.lng], { icon: driverIcon })
        .addTo(map)
        .bindPopup(`<b>${order.driverInfo?.name || 'Rider'}</b><br/>En Route`);

      driverMarkerRef.current = driverMarker;

      const routePolyline = window.L.polyline(
        [
          [store.lat, store.lng],
          [currentDriver.lat, currentDriver.lng],
          [dest.lat, dest.lng]
        ],
        { color: '#e23744', weight: 4, opacity: 0.8, dashArray: '8, 8' }
      ).addTo(map);

      routePolylineRef.current = routePolyline;

      const bounds = window.L.latLngBounds([
        [store.lat, store.lng],
        [dest.lat, dest.lng]
      ]);
      map.fitBounds(bounds, { padding: [50, 50] });

      leafletMapInstance.current = map;
    } else if (leafletMapInstance.current && driverMarkerRef.current) {
      driverMarkerRef.current.setLatLng([currentDriver.lat, currentDriver.lng]);
      if (routePolylineRef.current) {
        routePolylineRef.current.setLatLngs([
          [store.lat, store.lng],
          [currentDriver.lat, currentDriver.lng],
          [dest.lat, dest.lng]
        ]);
      }
    }
  }, [order, loading, driverPos]);

  useEffect(() => {
    return () => {
      if (leafletMapInstance.current) {
        leafletMapInstance.current.remove();
        leafletMapInstance.current = null;
      }
    };
  }, []);

  if (loading) {
    return (
      <div className="tracker-modal-overlay">
        <div className="tracker-modal-content text-center py-5">
          <div className="spinner-border text-danger" role="status" style={{ width: '3rem', height: '3rem' }}></div>
          <p className="mt-3 text-muted">Loading System Admin Radar Telemetry...</p>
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
        <div className="tracker-header">
          <div>
            <div className="flex-align gap-2">
              <span className="live-badge-pulse"><i className="fas fa-shield-alt"></i> ADMIN SYSTEM COMMAND</span>
              <span className="order-id-code">#{order._id.slice(-6).toUpperCase()}</span>
            </div>
            <h3 className="tracker-title mt-1">Live Order Location Monitor</h3>
          </div>
          <button className="tracker-close-btn" onClick={onClose}>
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="tracker-map-wrapper">
          <div id="admin-live-map" ref={mapRef} className="live-leaflet-map"></div>
        </div>

        <div className="tracker-grid-footer">
          <div className="driver-card-box">
            <h5 className="summary-title"><i className="fas fa-motorcycle"></i> Assigned Rider</h5>
            <div className="driver-header flex-row">
              <div className="driver-avatar-wrapper">
                <img src={driver.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"} alt={driver.name} />
                <span className="online-indicator"></span>
              </div>
              <div className="driver-details">
                <h5 className="driver-name">{driver.name}</h5>
                <p className="driver-vehicle">{driver.vehicle}</p>
                <div className="driver-rating"><i className="fas fa-phone-alt"></i> {driver.phone}</div>
              </div>
            </div>
          </div>

          <div className="order-items-summary-box">
            <h5 className="summary-title"><i className="fas fa-info-circle"></i> Customer & Order Details</h5>
            <p className="mb-1"><strong>Customer:</strong> {order.address?.firstName} {order.address?.lastName}</p>
            <p className="mb-1"><strong>Phone:</strong> {order.address?.phone}</p>
            <p className="mb-1"><strong>Total Amount:</strong> ${Number(order.amount).toFixed(2)}</p>
            <p className="text-danger font-bold mt-2"><strong>Pipeline Status:</strong> {order.status} (~{etaMins} mins ETA)</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LiveOrderTracker;
