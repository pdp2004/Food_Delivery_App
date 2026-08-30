import { useContext, useEffect, useState, useCallback } from "react";
import "./Users.css";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const Users = ({ url }) => {
  const navigate = useNavigate();
  const { token, admin } = useContext(StoreContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${url}/api/auth/users`, {
        headers: { token, Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setUsers(response.data.data);
      } else {
        toast.error(response.data.msg || "Failed to fetch users");
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users list");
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
    fetchUsers();
  }, [admin, token, fetchUsers, navigate]);

  const handleBlockToggle = async (user) => {
    const action = user.isBlocked ? "unblock" : "block";
    try {
      const response = await axios.post(
        `${url}/api/auth/users/block`,
        { userId: user._id, isBlocked: !user.isBlocked },
        { headers: { token, Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        toast.success(`User successfully ${action}ed`);
        // Local state update to feel responsive
        setUsers(prevUsers =>
          prevUsers.map(u => (u._id === user._id ? { ...u, isBlocked: !u.isBlocked } : u))
        );
      } else {
        toast.error(response.data.msg || `Failed to ${action} user`);
      }
    } catch (error) {
      console.error(`Error toggling block state:`, error);
      toast.error(error.response?.data?.msg || `Failed to perform block action`);
    }
  };

  if (loading) {
    return (
      <div className="users-loading">
        <i className="fas fa-spinner fa-spin loading-icon"></i>
        <p>Loading User Accounts...</p>
      </div>
    );
  }

  return (
    <div className="users-page animate-fade-in">
      <div className="users-header">
        <h3>User Management</h3>
        <p className="subtitle">View user registration list, track roles, and manage account access status.</p>
      </div>
      <hr />

      <div className="users-list-container">
        {users.length === 0 ? (
          <div className="list-empty">No users registered in the database.</div>
        ) : (
          <div className="users-table">
            <div className="users-table-header">
              <b>Name</b>
              <b>Email</b>
              <b>Role</b>
              <b>Joined</b>
              <b className="text-center">Status</b>
              <b className="text-center">Action</b>
            </div>
            {users.map((user, index) => (
              <div key={index} className="users-table-row animate-fade-in">
                <p className="user-name">
                  <i className="fas fa-user-circle user-avatar"></i>
                  {user.name}
                </p>
                <p className="user-email">{user.email}</p>
                <p className="user-role">
                  <span className={`role-badge ${user.role?.toLowerCase()}`}>
                    {user.role}
                  </span>
                </p>
                <p className="user-joined">
                  {new Date(user.joined).toLocaleDateString()}
                </p>
                <div className="user-status text-center">
                  {user.isBlocked ? (
                    <span className="status-indicator status-blocked">Blocked</span>
                  ) : (
                    <span className="status-indicator status-active">Active</span>
                  )}
                </div>
                <div className="user-action text-center">
                  <button
                    onClick={() => handleBlockToggle(user)}
                    className={`action-btn ${user.isBlocked ? "btn-unblock" : "btn-block"}`}
                    title={user.isBlocked ? "Unblock user" : "Block user"}
                  >
                    {user.isBlocked ? (
                      <span><i className="fas fa-unlock"></i> Unblock</span>
                    ) : (
                      <span><i className="fas fa-ban"></i> Block</span>
                    )}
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

export default Users;
