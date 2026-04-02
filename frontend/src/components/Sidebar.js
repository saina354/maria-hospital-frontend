import React from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Sidebar({ items, active, onNavigate }) {
  const { user, logout } = useAuth();
  const roleColors = { admin: 'badge-admin', doctor: 'badge-doctor', patient: 'badge-patient', receptionist: 'badge-receptionist' };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div style={{ fontSize: 22, marginBottom: 4 }}>🏥</div>
        <div className="hospital-name">Maria Hospital</div>
        <div className="hospital-sub">Hospital Management System</div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section">MENU</div>
        {items.map(item => (
          <button key={item.id} className={`nav-item ${active === item.id ? 'active' : ''}`} onClick={() => onNavigate(item.id)}>
            <span style={{ fontSize: 16 }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <div className="user-avatar">{user?.name?.charAt(0)}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role}</div>
            </div>
          </div>
          <span className={`badge-role ${roleColors[user?.role]}`}>{user?.role}</span>
        </div>
        <button className="nav-item" style={{ color: '#f87171' }} onClick={() => { logout(); toast.success('Logged out'); }}>
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}
