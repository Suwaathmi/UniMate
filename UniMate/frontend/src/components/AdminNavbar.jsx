import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminNavbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const isActivePage = (path) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  // Only show admin navbar for admin users
  if (!user || user.role !== 'ADMIN') {
    return null;
  }

  return (
    <nav className="admin-navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/admin/dashboard" className="navbar-brand">
            <h2>UniMateLK <span className="admin-badge">Admin</span></h2>
          </Link>

          <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
            <Link
              to="/admin/dashboard"
              className={`navbar-link ${isActivePage('/admin/dashboard') ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              Dashboard
            </Link>
            <Link
              to="/admin/events"
              className={`navbar-link ${isActivePage('/admin/events') ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              Events
            </Link>
            <Link
              to="/admin/universities"
              className={`navbar-link ${isActivePage('/admin/universities') ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              Universities
            </Link>
            <Link
              to="/admin/registrations"
              className={`navbar-link ${isActivePage('/admin/registrations') ? 'active' : ''}`}
              onClick={() => setIsMenuOpen(false)}
            >
              Registrations
            </Link>
            
            <div className="navbar-divider"></div>
            
            <Link
              to="/dashboard"
              className="navbar-link student-view"
              onClick={() => setIsMenuOpen(false)}
            >
              Student View
            </Link>

            <div className="navbar-user">
              <span className="user-name">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="user-role">Administrator</span>
              <button className="btn btn-outline logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>

          <button
            className="navbar-toggle"
            onClick={toggleMenu}
            aria-label="Toggle navigation"
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default AdminNavbar;