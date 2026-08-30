import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import './Profile.css';

const Profile = () => {
  const navigate = useNavigate();
  const { setToken, user, setUser } = useContext(StoreContext);

  const [ordersCount, setOrdersCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [updating, setUpdating] = useState(false);

  // Fetch total orders
  useEffect(() => {
    const fetchOrdersCount = async () => {
      const token = localStorage.getItem('token');

      // User is not logged in
      if (!user || !token) {
        setLoading(false);
        return;
      }

      // Prepopulate editing state
      setEditName(user.name || '');

      try {
        const response = await axios.post('/api/orders/userorders', {}, {
          headers: {
            token,
          },
        });

        if (response.data?.success) {
          setOrdersCount(response.data.data.length);
        } else {
          setOrdersCount(0);
        }
      } catch (error) {
        console.error(
          'Error fetching orders count for profile:',
          error.response?.data || error.message
        );
        setOrdersCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchOrdersCount();
  }, [user]);

  // Get first letter of user's name
  const getAvatarLetter = (name) => {
    if (!name) return 'U';
    return name.trim().charAt(0).toUpperCase();
  };

  // Format date
  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) {
      return '—';
    }
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setOrdersCount(0);
    navigate('/');
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      toast.error('Name cannot be empty');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      setUpdating(true);
      const response = await axios.post(
        '/api/auth/profile/update',
        {
          name: editName,
          password: editPassword || undefined
        },
        {
          headers: { token }
        }
      );

      if (response.data?.success) {
        const updatedUser = response.data.user;
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
        toast.success('Profile updated successfully');
        setIsEditing(false);
        setEditPassword('');
      } else {
        toast.error(response.data?.msg || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error(error.response?.data?.msg || 'Error updating profile');
    } finally {
      setUpdating(false);
    }
  };

  // If user is not logged in
  if (!user) {
    return (
      <div
        className="container"
        style={{
          minHeight: '80vh',
          padding: '40px 20px',
          textAlign: 'center',
        }}
      >
        <div className="profile-card">
          <div className="avatar">U</div>
          <h3
            style={{
              fontSize: '1.6rem',
              fontWeight: 700,
              color: '#212529',
              marginTop: '12px',
            }}
          >
            User not logged in
          </h3>
          <p
            style={{
              color: '#868e96',
              fontSize: '1rem',
            }}
          >
            Please login to view your profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="container"
      style={{
        minHeight: '80vh',
        padding: '40px 20px',
      }}
    >
      <div className="profile-card">
        {/* Avatar */}
        <div className="avatar">
          {getAvatarLetter(user.name)}
        </div>

        {/* Edit Form */}
        {isEditing ? (
          <form onSubmit={handleUpdateProfile} className="profile-edit-form">
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>New Password (leave blank to keep current)</label>
              <input
                type="password"
                placeholder="Enter new password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
              />
            </div>
            <div className="form-buttons">
              <button type="submit" className="btn btn-save" disabled={updating}>
                {updating ? 'Saving...' : 'Save Changes'}
              </button>
              <button
                type="button"
                className="btn btn-cancel"
                onClick={() => {
                  setIsEditing(false);
                  setEditName(user.name || '');
                  setEditPassword('');
                }}
                disabled={updating}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            {/* User Name */}
            <h3
              style={{
                fontSize: '1.6rem',
                fontWeight: 700,
                color: '#212529',
                marginTop: '12px',
              }}
            >
              {user.name || 'User'}
            </h3>

            {/* User Email */}
            <p
              style={{
                color: '#868e96',
                fontSize: '1rem',
                marginBottom: '24px',
              }}
            >
              {user.email || 'No email available'}
            </p>

            <div style={{ marginTop: '20px', width: '100%' }}>
              {/* Member Since */}
              <div className="info-row">
                <span style={{ color: '#495057', fontWeight: 500 }}>Member since</span>
                <span style={{ color: '#212529', fontWeight: 600 }}>
                  {formatDate(user.joined || user.createdAt)}
                </span>
              </div>

              {/* Total Orders */}
              <div className="info-row">
                <span style={{ color: '#495057', fontWeight: 500 }}>Total orders</span>
                <span style={{ color: '#e23744', fontWeight: 700 }}>
                  {loading ? (
                    <i className="fas fa-spinner fa-spin" style={{ fontSize: '0.9rem' }}></i>
                  ) : (
                    ordersCount
                  )}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="profile-buttons-row">
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn btn-edit-profile"
                >
                  Edit Profile
                </button>
                <button onClick={logout} className="btn btn-outline">
                  Logout
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;
