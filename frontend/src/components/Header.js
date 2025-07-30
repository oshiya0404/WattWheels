import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';
import '../styles/Header.css';

const Header = () => {
  const { user, logout } = useContext(AuthContext);
  const { getItemCount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="header-left">
          <Link to="/" className="logo">
            <span className="logo-icon">⚡</span>
            WattWheels
          </Link>
        </div>

        <nav className="header-nav">
          <Link to="/" className="nav-link">Home</Link>
          <Link to="/products" className="nav-link">Shop Cars</Link>
          <Link to="/compare-vehicles" className="nav-link">Compare</Link>
          <Link to="/hot-deals" className="nav-link">🔥 Deals</Link>
          <Link to="/loan-calculator" className="nav-link">Get Financing</Link>
        </nav>

        <div className="header-right">
          {user ? (
            <>
              <Link to="/cart" className="cart-link">
                🛒 My Cart
                {getItemCount() > 0 && (
                  <span className="cart-count">{getItemCount()}</span>
                )}
              </Link>
              <div className="user-menu">
                <span className="user-greeting">Hey, {user.firstName}!</span>
                <div className="user-dropdown">
                  <Link to="/profile" className="dropdown-item">My Account</Link>
                  {user.role === 'admin' && (
                    <Link to="/admin" className="dropdown-item">Admin</Link>
                  )}
                  <button onClick={handleLogout} className="dropdown-item logout-btn">
                    Sign Out
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-small">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-small">Get Started</Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header; 