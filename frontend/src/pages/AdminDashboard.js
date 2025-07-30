import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalProducts: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({});
  const [updateStatus, setUpdateStatus] = useState({ loading: false, error: null, success: false });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [usersRes, productsRes, ordersRes] = await Promise.all([
        axios.get('/api/users'),
        axios.get('/api/products'),
        axios.get('/api/orders')
      ]);
      

      setEditingProduct(null);
      setFormData({});
      setUpdateStatus({ loading: false, error: null, success: false });

      const usersData = usersRes.data.data || usersRes.data || [];
      const productsData = productsRes.data.data || productsRes.data || [];
      const ordersData = ordersRes.data.data || ordersRes.data || [];

      setUsers(usersData);
      setProducts(productsData);
      setRecentOrders(ordersData.slice(0, 10));
      
      setStats({
        totalUsers: usersData.length,
        totalOrders: ordersData.length,
        totalRevenue: ordersData.reduce((sum, order) => sum + (order.total || 0), 0),
        totalProducts: productsData.length
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await axios.delete(`/api/users/${userId}`);
      setUsers(users.filter(u => u.id !== userId));
      setStats(prev => ({ ...prev, totalUsers: prev.totalUsers - 1 }));
    } catch (error) {
      alert('Failed to delete user');
    }
  };

  const handleEditProduct = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock || 0,
      imageUrl: product.imageUrl
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'price' || name === 'stock' ? parseFloat(value) : value
    });
  };

  const saveProductChanges = async () => {
    if (!editingProduct) return;
    
    setUpdateStatus({ loading: true, error: null, success: false });
    
    try {
      await axios.put(`/api/products/${editingProduct.id}`, formData);
      

      setProducts(products.map(p => 
        p.id === editingProduct.id ? { ...p, ...formData } : p
      ));
      
      setUpdateStatus({ loading: false, error: null, success: true });
      

      setTimeout(() => {
        setUpdateStatus(prev => ({ ...prev, success: false }));
      }, 3000);
    } catch (error) {
      console.error('Failed to update product:', error);
      setUpdateStatus({ 
        loading: false, 
        error: error.response?.data?.error || 'Failed to update product. Please try again.', 
        success: false 
      });
    }
  };

  const cancelEdit = () => {
    setEditingProduct(null);
    setFormData({});
    setUpdateStatus({ loading: false, error: null, success: false });
  };

  const StatCard = ({ title, value, icon, color }) => (
    <div className={`stat-card ${color}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <h3>{title}</h3>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );

  const SimpleChart = ({ data, title }) => {
    const maxValue = Math.max(...data.map(d => d.value));
    
    return (
      <div className="simple-chart">
        <h4>{title}</h4>
        <div className="chart-bars">
          {data.map((item, index) => (
            <div key={index} className="chart-bar-container">
              <div className="chart-label">{item.label}</div>
              <div className="chart-bar-track">
                <div 
                  className="chart-bar"
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                ></div>
              </div>
              <div className="chart-value">{item.value}</div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="admin-dashboard loading">
        <div className="spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  const chartData = [
    { label: 'Users', value: stats.totalUsers },
    { label: 'Orders', value: stats.totalOrders },
    { label: 'Products', value: stats.totalProducts }
  ];

  const revenueByMonth = [
    { label: 'Jan', value: Math.floor(stats.totalRevenue * 0.1) },
    { label: 'Feb', value: Math.floor(stats.totalRevenue * 0.15) },
    { label: 'Mar', value: Math.floor(stats.totalRevenue * 0.2) },
    { label: 'Apr', value: Math.floor(stats.totalRevenue * 0.25) },
    { label: 'May', value: Math.floor(stats.totalRevenue * 0.3) }
  ];

  return (
    <div className="admin-dashboard">
      <div className="container">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.firstName}! Manage your electric car store.</p>
        </div>

        <div className="dashboard-tabs">
          <button 
            className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users
          </button>
          <button 
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
          <button 
            className={`tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Products
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="dashboard-content">
            <div className="stats-grid">
              <StatCard 
                title="Total Users" 
                value={stats.totalUsers} 
                icon="👥" 
                color="blue"
              />
              <StatCard 
                title="Total Orders" 
                value={stats.totalOrders} 
                icon="📋" 
                color="green"
              />
              <StatCard 
                title="Total Revenue" 
                value={`$${stats.totalRevenue.toLocaleString()}`} 
                icon="💵" 
                color="purple"
              />
              <StatCard 
                title="Total Products" 
                value={stats.totalProducts} 
                icon="🚗" 
                color="orange"
              />
            </div>

            <div className="charts-grid">
              <SimpleChart data={chartData} title="Platform Overview" />
              <SimpleChart data={revenueByMonth} title="Revenue by Month ($)" />
            </div>

            <div className="recent-activity">
              <h3>Recent Orders</h3>
              <div className="orders-table">
                {recentOrders.length > 0 ? (
                  <table>
                    <thead>
                      <tr>
                        <th>Order ID</th>
                        <th>Customer</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map(order => (
                        <tr key={order.id}>
                          <td>#{order.id?.slice(-8)}</td>
                          <td>{order.customerName || 'N/A'}</td>
                          <td>${order.total?.toLocaleString()}</td>
                          <td>
                            <span className={`status ${order.status}`}>
                              {order.status || 'pending'}
                            </span>
                          </td>
                          <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No recent orders to display.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="dashboard-content">
            <h3>User Management</h3>
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(user => (
                    <tr key={user.id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>
                        <span className={`role ${user.role}`}>
                          {user.role}
                        </span>
                      </td>
                      <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button 
                          className="btn btn-danger btn-small"
                          onClick={() => deleteUser(user.id)}
                          disabled={user.role === 'admin'}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="dashboard-content">
            <h3>Order Management</h3>
            <div className="orders-table">
              {recentOrders.length > 0 ? (
                <table>
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map(order => (
                      <tr key={order.id}>
                        <td>#{order.id?.slice(-8)}</td>
                        <td>{order.customerName || 'N/A'}</td>
                        <td>{order.itemCount || 1} items</td>
                        <td>${order.total?.toLocaleString()}</td>
                        <td>
                          <span className={`status ${order.status}`}>
                            {order.status || 'pending'}
                          </span>
                        </td>
                        <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No orders to display.</p>
              )}
            </div>
          </div>
        )}

        {activeTab === 'products' && (
          <div className="dashboard-content">
            <h3>Product Management</h3>
            
            {editingProduct ? (
              <div className="edit-product-form">
                <h4>Edit Product</h4>
                {updateStatus.success && (
                  <div className="alert alert-success">
                    Product updated successfully!
                  </div>
                )}
                {updateStatus.error && (
                  <div className="alert alert-error">
                    {updateStatus.error}
                  </div>
                )}
                
                <div className="form-grid">
                  <div className="form-group">
                    <label>Product Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name || ''}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Category</label>
                    <input
                      type="text"
                      name="category"
                      value={formData.category || ''}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input
                      type="number"
                      name="price"
                      value={formData.price || 0}
                      onChange={handleInputChange}
                      className="form-control"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Stock</label>
                    <input
                      type="number"
                      name="stock"
                      value={formData.stock || 0}
                      onChange={handleInputChange}
                      className="form-control"
                      min="0"
                      step="1"
                    />
                  </div>
                  
                  <div className="form-group full-width">
                    <label>Image URL</label>
                    <input
                      type="text"
                      name="imageUrl"
                      value={formData.imageUrl || ''}
                      onChange={handleInputChange}
                      className="form-control"
                    />
                  </div>
                  
                  <div className="form-group full-width">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={formData.description || ''}
                      onChange={handleInputChange}
                      className="form-control"
                      rows="4"
                    ></textarea>
                  </div>
                </div>
                
                <div className="form-actions">
                  <button 
                    className="btn btn-secondary"
                    onClick={cancelEdit}
                    disabled={updateStatus.loading}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn btn-primary"
                    onClick={saveProductChanges}
                    disabled={updateStatus.loading}
                  >
                    {updateStatus.loading ? (
                      <>
                        <span className="spinner-small"></span>
                        Saving...
                      </>
                    ) : 'Save Changes'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="products-table">
                <table>
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(product => (
                      <tr key={product.id}>
                        <td className="product-thumbnail">
                          <img 
                                                          src={product.imageUrl || '/assets/images/testa%20model%203.jpg'} 
                            alt={product.name}
                          />
                        </td>
                        <td>{product.name}</td>
                        <td>{product.category}</td>
                        <td>${product.price?.toLocaleString()}</td>
                        <td>
                          <span className={`stock-badge ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                            {product.stock > 0 ? product.stock : 'Out of Stock'}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn btn-primary btn-small"
                            onClick={() => handleEditProduct(product)}
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard; 