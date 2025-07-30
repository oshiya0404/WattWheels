import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import '../styles/Profile.css';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        password: '',
        confirmPassword: ''
      });
      loadOrders();
    }
  }, [user]);

  const loadOrders = async () => {
    try {
      const response = await axios.get('/api/orders');
      const orderData = response.data.data || response.data || [];
      setOrders(Array.isArray(orderData) ? orderData : []);
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password && formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email
      };
      
      if (formData.password) {
        updateData.password = formData.password;
      }

      await axios.put('/api/users/profile', updateData);
      alert('Profile updated successfully!');
      setIsEditing(false);
      setFormData(prev => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (error) {
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  if (!user) {
    return (
      <div className="profile-page loading">
        <div className="spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account and view your order history</p>
        </div>

        <div className="profile-header">
          <div className="profile-info">
            <h2>Welcome back, {user.firstName}!</h2>
            <p className="profile-email">{user.email}</p>
            <span className={`profile-role ${user.role}`}>
              {user.role === 'admin' ? '👑 Administrator' : '🚗 Customer'}
            </span>
          </div>
        </div>

        <div className="profile-content">
          <div className="profile-main">
            <div className="profile-card">
              <div className="card-header">
                <h3>Account Information</h3>
                <button
                  className={`btn ${isEditing ? 'btn-outline' : 'btn-primary'}`}
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>

              {isEditing ? (
                <form onSubmit={handleSubmit} className="profile-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>First Name</label>
                      <input
                        type="text"
                        name="firstName"
                        value={formData.firstName}
                        onChange={handleChange}
                        className="form-control"
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Last Name</label>
                      <input
                        type="text"
                        name="lastName"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="form-control"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="form-control"
                      required
                    />
                  </div>

                  <div className="form-divider">
                    <span>Change Password (Optional)</span>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>New Password</label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Leave blank to keep current"
                      />
                    </div>
                    <div className="form-group">
                      <label>Confirm Password</label>
                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Confirm new password"
                      />
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={loading}
                    >
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-display">
                  <div className="info-grid">
                    <div className="info-item">
                      <label>Full Name</label>
                      <span>{user.firstName} {user.lastName}</span>
                    </div>
                    <div className="info-item">
                      <label>Email</label>
                      <span>{user.email}</span>
                    </div>
                    <div className="info-item">
                      <label>Role</label>
                      <span className={`role-badge ${user.role}`}>
                        {user.role === 'admin' ? 'Administrator' : 'Customer'}
                      </span>
                    </div>
                    <div className="info-item">
                      <label>Member Since</label>
                      <span>{new Date(user.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="profile-card">
              <h3>Order History</h3>
              {orders.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📦</div>
                  <h3>No orders yet</h3>
                  <p>When you make your first purchase, it will appear here.</p>
                  <a href="/products" className="btn btn-primary">
                    Start Shopping
                  </a>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map(order => (
                    <div key={order.id} className="order-item">
                      <div className="order-header">
                        <div className="order-id">
                          <strong>Order #{order.id?.slice(-8)}</strong>
                          <span className="order-date">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="order-status">
                          <span className={`status ${order.status}`}>
                            {order.status || 'pending'}
                          </span>
                        </div>
                      </div>
                      <div className="order-details">
                        <div className="order-items">
                          {order.items?.map(item => (
                            <div key={item.id} className="order-product">
                              <img 
                                src={item.productImageUrl || '/api/placeholder/60/60'} 
                                alt={item.productName}
                              />
                              <div className="product-info">
                                <span className="product-name">{item.productName}</span>
                                <span className="product-quantity">Qty: {item.quantity}</span>
                              </div>
                              <span className="product-price">${item.price?.toLocaleString()}</span>
                            </div>
                          )) || (
                            <p>Order details not available</p>
                          )}
                        </div>
                        <div className="order-total">
                          <strong>Total: ${order.total?.toLocaleString()}</strong>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="profile-sidebar">
            <div className="profile-card">
              <h3>Quick Actions</h3>
              <div className="action-buttons">
                <a href="/products" className="action-btn">
                  🛒 Continue Shopping
                </a>
                <a href="/cart" className="action-btn">
                  🛍️ View Cart
                </a>

                {user.role === 'admin' && (
                  <a href="/admin" className="action-btn admin">
                    👑 Admin Dashboard
                  </a>
                )}
              </div>
            </div>

            <div className="profile-card">
              <h3>Account Security</h3>
              <div className="security-info">
                <div className="security-item">
                  <span className="security-icon">🔒</span>
                  <div>
                    <p>Password</p>
                    <small>Last updated recently</small>
                  </div>
                </div>
                <div className="security-item">
                  <span className="security-icon">📧</span>
                  <div>
                    <p>Email Verified</p>
                    <small>{user.email}</small>
                  </div>
                </div>
              </div>
            </div>

            <div className="profile-card danger-zone">
              <h3>Account Actions</h3>
              <button
                onClick={handleLogout}
                className="btn btn-danger btn-full"
              >
                🚪 Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile; 