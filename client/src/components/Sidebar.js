import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <i className="bi bi-qr-code-scan"></i>
        QR System
      </div>

      <div className="sidebar-nav">
        <NavLink to="/" end>
          <i className="bi bi-grid-1x2"></i>
          Dashboard
        </NavLink>
        <NavLink to="/qrcodes">
          <i className="bi bi-qr-code"></i>
          QR Codes
        </NavLink>
        <NavLink to="/scanner">
          <i className="bi bi-camera"></i>
          Scanner
        </NavLink>
        {isAdmin && (
          <NavLink to="/users">
            <i className="bi bi-people"></i>
            Users
          </NavLink>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="d-flex align-items-center gap-2 mb-2">
          <div
            className="rounded-circle d-flex align-items-center justify-content-center"
            style={{
              width: '32px',
              height: '32px',
              background: 'var(--primary)',
              color: '#fff',
              fontSize: '0.8rem',
              fontWeight: '600',
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div className="flex-grow-1">
            <div className="text-white small fw-medium">{user?.name}</div>
            <div className="text-muted" style={{ fontSize: '0.7rem' }}>
              {isAdmin ? 'Administrator' : 'User'}
            </div>
          </div>
        </div>
        <button className="btn btn-sm btn-outline-light w-100" onClick={handleLogout}>
          <i className="bi bi-box-arrow-right me-1"></i>Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;
