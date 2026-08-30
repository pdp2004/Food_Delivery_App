import React, { useContext, useEffect, useMemo } from "react";
import "./Dashboard.css";
import { StoreContext } from "../context/StoreContext";
import { Link, useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, foods, orders, token } = useContext(StoreContext);

  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [token, navigate]);

  const stats = useMemo(() => {
    // 1. Total Orders
    const totalOrdersCount = orders.length;

    // 2. Total Revenue
    const totalRevenue = orders.reduce((sum, order) => sum + Number(order.amount || 0), 0);

    // 3. Pending Orders (Pending or Processing)
    const pendingOrdersCount = orders.filter(
      (order) => order.status === "Pending" || order.status === "Food Processing"
    ).length;

    // 4. Best Selling Items calculation
    const itemStats = {};
    orders.forEach((order) => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach((item) => {
          if (!itemStats[item.name]) {
            itemStats[item.name] = {
              name: item.name,
              price: item.price || 0,
              quantity: 0,
              revenue: 0,
              image: item.image,
              category: item.category || "General",
            };
          }
          const qty = item.quantity || 1;
          itemStats[item.name].quantity += qty;
          itemStats[item.name].revenue += (item.price || 0) * qty;
        });
      }
    });

    const bestSellingItems = Object.values(itemStats)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    return {
      totalOrdersCount,
      totalRevenue,
      pendingOrdersCount,
      bestSellingItems,
    };
  }, [orders]);

  const { totalOrdersCount, totalRevenue, pendingOrdersCount, bestSellingItems } = stats;

  return (
    <div className="dashboard animate-fade-in">
      {/* Seller Store Header Banner */}
      <div className="dashboard-header-banner">
        <div className="banner-overlay"></div>
        <div className="banner-content">
          <div className="header-status-badge">
            <span className="status-dot online"></span>
            ACTIVE SELLER STORE
          </div>
          <h2>Welcome, {user?.name || "Seller"}</h2>
          <p className="cuisine-tag"><i className="fas fa-store"></i> Direct Food Management Dashboard</p>
          <div className="rating-time flex-row">
            <span><i className="fas fa-hamburger"></i> {foods.length} Total Food Dishes</span>
            <span><i className="fas fa-shopping-bag"></i> {totalOrdersCount} Total Orders</span>
          </div>
        </div>
      </div>

      {/* Main 4 Metric Cards */}
      <div className="dashboard-metrics-grid">
        {/* Total Orders */}
        <div className="metric-box box-orders">
          <div className="box-icon">
            <i className="fas fa-shopping-bag"></i>
          </div>
          <div className="box-info">
            <p className="box-label">Total Orders</p>
            <h3>{totalOrdersCount}</h3>
          </div>
          <Link to="/orders" className="box-action-link">View All Orders <i className="fas fa-chevron-right"></i></Link>
        </div>

        {/* Revenue */}
        <div className="metric-box box-revenue">
          <div className="box-icon">
            <i className="fas fa-dollar-sign"></i>
          </div>
          <div className="box-info">
            <p className="box-label">Revenue</p>
            <h3>${totalRevenue.toFixed(2)}</h3>
          </div>
          <Link to="/analytics" className="box-action-link">Financial Analytics <i className="fas fa-chevron-right"></i></Link>
        </div>

        {/* Pending Orders */}
        <div className="metric-box box-pending">
          <div className="box-icon">
            <i className="fas fa-clock"></i>
          </div>
          <div className="box-info">
            <p className="box-label">Pending Orders</p>
            <h3>{pendingOrdersCount}</h3>
          </div>
          <Link to="/orders?status=Pending" className="box-action-link">Action Required <i className="fas fa-chevron-right"></i></Link>
        </div>

        {/* Total Dishes */}
        <div className="metric-box box-dishes">
          <div className="box-icon">
            <i className="fas fa-hamburger"></i>
          </div>
          <div className="box-info">
            <p className="box-label">Menu Items</p>
            <h3>{foods.length}</h3>
          </div>
          <Link to="/menu" className="box-action-link">Manage Menu <i className="fas fa-chevron-right"></i></Link>
        </div>
      </div>

      {/* Best Selling Items & Recent Orders Grid */}
      <div className="dashboard-double-panel">
        {/* Best Selling Items Panel */}
        <div className="dashboard-card best-sellers-card">
          <div className="card-header flex-row">
            <div>
              <h4>Best Selling Items</h4>
              <p className="card-subtitle">Top performing dishes ranked by total order volume</p>
            </div>
            <Link to="/menu" className="card-link">Manage Items</Link>
          </div>
          <hr />

          {bestSellingItems.length === 0 ? (
            <div className="no-data-msg">
              <i className="fas fa-chart-pie"></i>
              <p>No item sales recorded yet.</p>
            </div>
          ) : (
            <div className="best-sellers-table">
              <div className="bs-header">
                <span>Rank</span>
                <span>Dish Name</span>
                <span>Category</span>
                <span className="text-right">Qty Sold</span>
                <span className="text-right">Revenue</span>
              </div>
              {bestSellingItems.map((item, idx) => (
                <div key={idx} className="bs-row animate-fade-in">
                  <span className="rank-badge">#{idx + 1}</span>
                  <div className="bs-dish-name">
                    <span className="name-bold">{item.name}</span>
                  </div>
                  <span className="category-pill">{item.category}</span>
                  <span className="text-right qty-count">{item.quantity} units</span>
                  <span className="text-right revenue-amount">${item.revenue.toFixed(2)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders Overview Panel */}
        <div className="dashboard-card recent-orders-card">
          <div className="card-header flex-row">
            <div>
              <h4>Recent Orders</h4>
              <p className="card-subtitle">Live incoming orders</p>
            </div>
            <Link to="/orders" className="card-link">View Orders</Link>
          </div>
          <hr />

          {orders.length === 0 ? (
            <div className="no-data-msg">
              <i className="fas fa-inbox"></i>
              <p>No orders received yet.</p>
            </div>
          ) : (
            <div className="recent-orders-mini-list">
              {orders.slice(0, 5).map((order, idx) => (
                <div key={idx} className="mini-order-item">
                  <div className="mo-info">
                    <p className="mo-customer">
                      <i className="fas fa-user-circle"></i> {order.address?.firstName} {order.address?.lastName}
                    </p>
                    <p className="mo-snippet">
                      {order.items?.map((i) => `${i.name} (x${i.quantity})`).join(", ")}
                    </p>
                  </div>
                  <div className="mo-status text-right">
                    <p className="mo-amount">${Number(order.amount || 0).toFixed(2)}</p>
                    <span className={`mo-badge ${order.status?.toLowerCase().replace(/ /g, "-")}`}>
                      {order.status}
                    </span>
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
