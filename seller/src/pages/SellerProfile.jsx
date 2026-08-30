import { useState, useEffect, useContext } from "react";
import "./SellerProfile.css";
import axios from "axios";
import { toast } from "react-toastify";
import { StoreContext } from "../context/StoreContext";
import { useNavigate } from "react-router-dom";

const SellerProfile = () => {
  const navigate = useNavigate();
  const { url, token, user, setUser, logout, foods, orders } = useContext(StoreContext);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [token, user, navigate]);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    try {
      setSubmitting(true);
      const res = await axios.post(
        `${url}/api/auth/profile/update`,
        { name, password: password || undefined },
        { headers: { token } }
      );

      if (res.data.success) {
        toast.success(res.data.message || "Profile updated successfully!");
        setUser(res.data.user);
        localStorage.setItem("providerUser", JSON.stringify(res.data.user));
        setPassword("");
      } else {
        toast.error(res.data.msg || "Failed to update profile");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error updating profile");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.info("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="seller-profile-page animate-fade-in">
      <div className="seller-profile-container">
        <div className="seller-profile-header flex-row">
          <div>
            <h3>Seller Account Profile</h3>
            <p className="subtitle">Manage personal credentials and password security settings.</p>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>
        <hr />

        <div className="profile-grid">
          {/* User Information Form */}
          <form onSubmit={onSubmitHandler} className="seller-profile-form">
            <div className="form-group flex-col">
              <label>Seller / Owner Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group flex-col">
              <label>Account Email (Read-only)</label>
              <input
                type="email"
                value={email}
                disabled
                className="disabled-input"
              />
            </div>

            <div className="form-group flex-col">
              <label>Update Password (leave blank to keep current)</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="save-btn" disabled={submitting}>
              {submitting ? "Saving Profile..." : "Save Account Changes"}
            </button>
          </form>

          {/* Account Summary Card */}
          <div className="account-summary-card">
            <div className="avatar-header flex-col">
              <div className="avatar-circle">
                <i className="fas fa-user-tie"></i>
              </div>
              <h4>{name || "Seller"}</h4>
              <span className="role-tag"><i className="fas fa-shield-alt"></i> Verified Seller</span>
            </div>

            <div className="summary-details-list">
              <div className="sd-item">
                <span className="sd-label">Role</span>
                <span className="sd-val">Food Partner Seller</span>
              </div>
              <div className="sd-item">
                <span className="sd-label">Email</span>
                <span className="sd-val">{email}</span>
              </div>
              <div className="sd-item">
                <span className="sd-label">Total Dishes</span>
                <span className="sd-val">{foods.length} Managed Items</span>
              </div>
              <div className="sd-item">
                <span className="sd-label">Total Orders</span>
                <span className="sd-val">{orders.length} Received</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerProfile;
