import { useContext, useEffect, useMemo, useState } from "react";
import "./SalesReport.css";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const SalesReport = () => {
  const navigate = useNavigate();
  const { token, user, orders } = useContext(StoreContext);
  const [timeframe, setTimeframe] = useState("all");

  useEffect(() => {
    if (!token) {
      navigate("/");
    }
  }, [token, navigate]);

  const analytics = useMemo(() => {
    const completedOrders = orders.filter((order) => order.status === "Delivered" || order.payment === true);

    const grossRevenue = completedOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0);
    const platformFeeRate = 0.15;
    const platformFee = grossRevenue * platformFeeRate;
    const netPayout = grossRevenue - platformFee;

    const today = new Date();
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayOrders = completedOrders.filter(order => new Date(order.date || today) >= startOfToday);
    const todaySales = todayOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const weeklyOrders = completedOrders.filter(order => new Date(order.date || today) >= sevenDaysAgo);
    const weeklySales = weeklyOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const monthlyOrders = completedOrders.filter(order => new Date(order.date || today) >= thirtyDaysAgo);
    const monthlySales = monthlyOrders.reduce((sum, order) => sum + Number(order.amount || 0), 0);

    const categorySales = {};
    completedOrders.forEach(order => {
      order.items?.forEach(item => {
        const cat = item.category || "General";
        const totalItemVal = (item.price || 0) * (item.quantity || 1);
        categorySales[cat] = (categorySales[cat] || 0) + totalItemVal;
      });
    });

    const categoryList = Object.entries(categorySales).map(([name, amount]) => ({
      name,
      amount,
      percentage: grossRevenue > 0 ? Math.round((amount / grossRevenue) * 100) : 0
    })).sort((a, b) => b.amount - a.amount);

    return {
      completedOrders,
      grossRevenue,
      platformFee,
      netPayout,
      todaySales,
      weeklySales,
      monthlySales,
      categoryList
    };
  }, [orders]);

  const {
    completedOrders,
    grossRevenue,
    platformFee,
    netPayout,
    todaySales,
    weeklySales,
    monthlySales,
    categoryList
  } = analytics;

  return (
    <div className="sales-report-page animate-fade-in">
      <div className="sales-container">
        <div className="sales-header flex-row">
          <div>
            <h3>Analytics & Revenue Dashboard</h3>
            <p className="subtitle">Real-time financial analytics, payout estimates, and sales insights for {user?.name || "Seller"}.</p>
          </div>
          <div className="timeframe-selector">
            <button
              className={`tf-btn ${timeframe === "all" ? "active" : ""}`}
              onClick={() => setTimeframe("all")}
            >
              All Time
            </button>
            <button
              className={`tf-btn ${timeframe === "month" ? "active" : ""}`}
              onClick={() => setTimeframe("month")}
            >
              This Month
            </button>
            <button
              className={`tf-btn ${timeframe === "week" ? "active" : ""}`}
              onClick={() => setTimeframe("week")}
            >
              This Week
            </button>
          </div>
        </div>

        <hr />

        <div className="metrics-grid">
          <div className="metric-card gross">
            <div className="metric-icon">
              <i className="fas fa-chart-line"></i>
            </div>
            <div className="metric-info">
              <p className="metric-title">Gross Sales Volume</p>
              <h3 className="metric-value">${grossRevenue.toFixed(2)}</h3>
              <span className="metric-desc">{completedOrders.length} completed transactions</span>
            </div>
          </div>

          <div className="metric-card deductions">
            <div className="metric-icon">
              <i className="fas fa-percentage"></i>
            </div>
            <div className="metric-info">
              <p className="metric-title">Platform Fee (15%)</p>
              <h3 className="metric-value">${platformFee.toFixed(2)}</h3>
              <span className="metric-desc">Service & payment processing</span>
            </div>
          </div>

          <div className="metric-card net">
            <div className="metric-icon">
              <i className="fas fa-wallet"></i>
            </div>
            <div className="metric-info">
              <p className="metric-title">Net Store Payout</p>
              <h3 className="metric-value">${netPayout.toFixed(2)}</h3>
              <span className="metric-desc">Estimated profit after fees</span>
            </div>
          </div>
        </div>

        <div className="analytics-grid">
          <div className="analytics-card">
            <h4><i className="fas fa-calendar-alt text-primary"></i> Sales Performance Breakdown</h4>
            <div className="period-bars-list">
              <div className="period-bar-item">
                <div className="p-info flex-row">
                  <span>Today's Sales</span>
                  <strong>${todaySales.toFixed(2)}</strong>
                </div>
                <div className="bar-bg">
                  <div
                    className="bar-fill bg-orange"
                    style={{ width: grossRevenue > 0 ? `${Math.min(100, (todaySales / grossRevenue) * 100)}%` : "0%" }}
                  ></div>
                </div>
              </div>

              <div className="period-bar-item">
                <div className="p-info flex-row">
                  <span>Last 7 Days</span>
                  <strong>${weeklySales.toFixed(2)}</strong>
                </div>
                <div className="bar-bg">
                  <div
                    className="bar-fill bg-blue"
                    style={{ width: grossRevenue > 0 ? `${Math.min(100, (weeklySales / grossRevenue) * 100)}%` : "0%" }}
                  ></div>
                </div>
              </div>

              <div className="period-bar-item">
                <div className="p-info flex-row">
                  <span>Last 30 Days</span>
                  <strong>${monthlySales.toFixed(2)}</strong>
                </div>
                <div className="bar-bg">
                  <div
                    className="bar-fill bg-green"
                    style={{ width: grossRevenue > 0 ? `${Math.min(100, (monthlySales / grossRevenue) * 100)}%` : "0%" }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="analytics-card">
            <h4><i className="fas fa-pie-chart text-warning"></i> Category Revenue Breakdown</h4>
            {categoryList.length === 0 ? (
              <p className="no-data-text">No category data recorded yet.</p>
            ) : (
              <div className="category-revenue-list">
                {categoryList.map((cat, idx) => (
                  <div key={idx} className="cat-rev-item">
                    <div className="cr-header flex-row">
                      <span className="cr-name">{cat.name}</span>
                      <span className="cr-amount">${cat.amount.toFixed(2)} ({cat.percentage}%)</span>
                    </div>
                    <div className="bar-bg">
                      <div className="bar-fill bg-purple" style={{ width: `${cat.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="transactions-card">
          <h4>Completed Transaction History</h4>
          {completedOrders.length === 0 ? (
            <p className="no-data-text">No completed transactions found.</p>
          ) : (
            <div className="sales-table">
              <div className="sales-table-header">
                <b>Order ID</b>
                <b>Customer</b>
                <b>Date</b>
                <b>Payment Status</b>
                <b className="text-right">Gross Amount</b>
                <b className="text-right">Net Payout (85%)</b>
              </div>
              {completedOrders.map((order, index) => {
                const orderDate = order.date ? new Date(order.date).toLocaleDateString() : new Date().toLocaleDateString();
                const grossAmt = Number(order.amount || 0);
                const netAmt = grossAmt * 0.85;

                return (
                  <div key={index} className="sales-table-row animate-fade-in">
                    <p className="order-id">#{order._id.slice(-6).toUpperCase()}</p>
                    <p className="customer-name">
                      {order.address?.firstName} {order.address?.lastName}
                    </p>
                    <p className="order-date">{orderDate}</p>
                    <p className="payment-status">
                      <span className="badge-payment"><i className="fas fa-check-circle"></i> Paid Online</span>
                    </p>
                    <p className="gross-amt text-right">${grossAmt.toFixed(2)}</p>
                    <p className="net-amt text-right">${netAmt.toFixed(2)}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalesReport;
