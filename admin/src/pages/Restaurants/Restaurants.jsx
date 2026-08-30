import { useContext, useEffect, useState, useCallback } from "react";
import "./Restaurants.css";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Restaurants = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRestaurants = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${url}/api/restaurants`);
      // Since it could return success/data object or directly array
      if (Array.isArray(response.data)) {
        setRestaurants(response.data);
      } else if (response.data.success) {
        setRestaurants(response.data.restaurant || response.data.data || []);
      }
    } catch (error) {
      console.error("Error fetching restaurants:", error);
      toast.error("Failed to load restaurants list");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (!token || !admin) {
      toast.error("Please Login First");
      navigate("/");
      return;
    }
    fetchRestaurants();
  }, [admin, token, fetchRestaurants, navigate]);

  const handleApprove = async (id) => {
    try {
      const response = await axios.post(
        `${url}/api/restaurants/${id}/approve`,
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success("Restaurant registration approved");
        setRestaurants(prev =>
          prev.map(r => (r._id === id ? { ...r, isApproved: true, isRejected: false } : r))
        );
      } else {
        toast.error(response.data.message || "Failed to approve restaurant");
      }
    } catch (error) {
      console.error("Error approving restaurant:", error);
      toast.error("Failed to perform approval action");
    }
  };

  const handleReject = async (id) => {
    try {
      const response = await axios.post(
        `${url}/api/restaurants/${id}/reject`,
        {},
        { headers: { token } }
      );
      if (response.data.success) {
        toast.warn("Restaurant registration rejected");
        setRestaurants(prev =>
          prev.map(r => (r._id === id ? { ...r, isApproved: false, isRejected: true } : r))
        );
      } else {
        toast.error(response.data.message || "Failed to reject restaurant");
      }
    } catch (error) {
      console.error("Error rejecting restaurant:", error);
      toast.error("Failed to perform rejection action");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this restaurant and all its items? This action cannot be undone.")) {
      return;
    }
    try {
      const response = await axios.delete(`${url}/api/restaurants/${id}`, {
        headers: { token }
      });
      if (response.data.success) {
        toast.success("Restaurant deleted successfully");
        setRestaurants(prev => prev.filter(r => r._id !== id));
      } else {
        toast.error(response.data.msg || "Failed to delete restaurant");
      }
    } catch (error) {
      console.error("Error deleting restaurant:", error);
      toast.error("Failed to delete restaurant");
    }
  };

  if (loading) {
    return (
      <div className="restaurants-loading">
        <i className="fas fa-spinner fa-spin loading-icon"></i>
        <p>Loading Restaurant Partners...</p>
      </div>
    );
  }

  return (
    <div className="restaurants-page animate-fade-in">
      <div className="restaurants-header">
        <h3>Restaurant Partner Management</h3>
        <p className="subtitle">Approve pending applications, manage verified kitchens, or terminate partnerships.</p>
      </div>
      <hr />

      <div className="restaurants-list-container">
        {restaurants.length === 0 ? (
          <div className="list-empty">No restaurant partners registered.</div>
        ) : (
          <div className="restaurants-table">
            <div className="restaurants-table-header">
              <b>Banner</b>
              <b>Name</b>
              <b>Cuisine</b>
              <b>Rating</b>
              <b className="text-center">Approval Status</b>
              <b className="text-center">Actions</b>
            </div>
            {restaurants.map((rest, index) => (
              <div key={index} className="restaurants-table-row animate-fade-in">
                <div className="rest-img-wrapper">
                  <img
                    src={rest.imageUrl || (rest.image ? `${url}/images/${rest.image}` : "/placeholder-restaurant.jpg")}
                    alt={rest.name}
                    onError={(e) => {
                      e.target.src = "/placeholder-restaurant.jpg";
                    }}
                  />
                </div>
                <p className="rest-name">{rest.name}</p>
                <p className="rest-cuisine">{rest.cuisine}</p>
                <p className="rest-rating">
                  <i className="fas fa-star text-warning"></i> {rest.rating || "New"}
                </p>
                <div className="rest-status text-center">
                  {rest.isApproved ? (
                    <span className="badge badge-approved">Approved</span>
                  ) : rest.isRejected ? (
                    <span className="badge badge-rejected">Rejected</span>
                  ) : (
                    <span className="badge badge-pending">Pending</span>
                  )}
                </div>
                <div className="rest-actions text-center">
                  {!rest.isApproved && (
                    <button
                      onClick={() => handleApprove(rest._id)}
                      className="btn-action btn-approve"
                      title="Approve registration"
                    >
                      <i className="fas fa-check"></i>
                    </button>
                  )}
                  {rest.isApproved && (
                    <button
                      onClick={() => handleReject(rest._id)}
                      className="btn-action btn-reject"
                      title="Reject/Suspend registration"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(rest._id)}
                    className="btn-action btn-delete"
                    title="Delete partner"
                  >
                    <i className="fas fa-trash-alt"></i>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Restaurants;
