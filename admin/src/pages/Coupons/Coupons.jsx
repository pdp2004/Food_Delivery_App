import { useState, useEffect, useContext, useCallback } from "react";
import "./Coupons.css";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Coupons = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState("");
  const [expireDate, setExpireDate] = useState("");
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const fetchCoupons = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${url}/api/coupon/list`, {
        headers: { token }
      });
      if (res.data.success) {
        setCoupons(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching coupons:", error);
      toast.error("Failed to load coupons");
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
    fetchCoupons();
  }, [admin, token, fetchCoupons, navigate]);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (!code.trim()) {
      toast.error("Coupon code is required");
      return;
    }
    if (!discount || Number(discount) < 0 || Number(discount) > 100) {
      toast.error("Discount percentage must be between 0 and 100");
      return;
    }
    if (!expireDate) {
      toast.error("Expiration date is required");
      return;
    }

    try {
      setSubmitting(true);
      const response = await axios.post(
        `${url}/api/coupon/add`,
        { code, discount: Number(discount), expireDate },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        setCode("");
        setDiscount("");
        setExpireDate("");
        fetchCoupons();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error adding coupon:", error);
      toast.error(error.response?.data?.message || "Failed to create coupon");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCoupon = async (id) => {
    if (!window.confirm("Are you sure you want to delete this coupon?")) {
      return;
    }
    try {
      const res = await axios.delete(`${url}/api/coupon/${id}`, {
        headers: { token }
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setCoupons((prev) => prev.filter((coup) => coup._id !== id));
      } else {
        toast.error(res.data.message);
      }
    } catch (error) {
      console.error("Error deleting coupon:", error);
      toast.error("Failed to delete coupon");
    }
  };

  if (loading) {
    return (
      <div className="coupons-loading">
        <i className="fas fa-spinner fa-spin loading-icon"></i>
        <p>Loading Coupons...</p>
      </div>
    );
  }

  return (
    <div className="coupons-page animate-fade-in">
      <div className="coupons-header">
        <h3>Promotional Coupons</h3>
        <p className="subtitle">Manage discount promo codes and customer checkout savings.</p>
      </div>
      <hr />

      <div className="coupons-content">
        {/* Add Coupon Form */}
        <form onSubmit={onSubmitHandler} className="add-coupon-form">
          <h4>Create Discount Coupon</h4>
          <div className="form-group flex-col">
            <label>Coupon Code</label>
            <input
              type="text"
              placeholder="e.g. SAVE20, SUMMERSALE"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </div>
          <div className="form-group flex-col">
            <label>Discount Rate (%)</label>
            <input
              type="number"
              placeholder="e.g. 20"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              required
            />
          </div>
          <div className="form-group flex-col">
            <label>Expiration Date</label>
            <input
              type="date"
              value={expireDate}
              onChange={(e) => setExpireDate(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? "Creating..." : "Create Coupon"}
          </button>
        </form>

        {/* Coupons List */}
        <div className="coupons-list-container">
          <h4>Active Coupons</h4>
          {coupons.length === 0 ? (
            <p className="empty-msg">No active coupons. Create one to begin.</p>
          ) : (
            <div className="coupons-table">
              <div className="coupons-table-header">
                <b>Code</b>
                <b>Discount</b>
                <b>Expiry Date</b>
                <b className="text-center">Status</b>
                <b className="text-center">Action</b>
              </div>
              {coupons.map((c, index) => {
                const isExpired = new Date() > new Date(c.expireDate);
                return (
                  <div key={index} className="coupons-table-row animate-fade-in">
                    <p className="coupon-code-txt">{c.code}</p>
                    <p className="coupon-discount-txt">{c.discount}% OFF</p>
                    <p className="coupon-date-txt">{new Date(c.expireDate).toLocaleDateString()}</p>
                    <div className="text-center">
                      {isExpired ? (
                        <span className="status-lbl status-expired">Expired</span>
                      ) : (
                        <span className="status-lbl status-active">Active</span>
                      )}
                    </div>
                    <div className="text-center">
                      <button
                        type="button"
                        className="delete-coupon-btn"
                        onClick={() => deleteCoupon(c._id)}
                      >
                        <i className="fas fa-trash-alt"></i>
                      </button>
                    </div>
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

export default Coupons;
