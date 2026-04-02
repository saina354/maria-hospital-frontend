import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login({ onRegister }) {
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome to Maria Hospital!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally { setLoading(false); }
  };

  const quickLogin = (email, password) => { setForm({ email, password }); };

  return (
    <div className="login-page">
      <div className="login-left">
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <div className="login-logo">🏥</div>
          <div className="login-title">Maria Hospital</div>
          <div className="login-desc">Advanced Hospital Management System — Providing quality healthcare with digital excellence</div>
          <div className="login-features">
            {[['🩺', 'Expert Medical Team', '50+ specialist doctors'],
              ['🛏️', 'Modern Facilities', 'ICU, Emergency & Private wards'],
              ['📋', 'Digital Records', 'Complete patient history & prescriptions'],
              ['💊', 'Integrated Billing', 'Transparent & easy payment'],
            ].map(([icon, title, desc]) => (
              <div key={title} className="login-feature">
                <div className="login-feature-icon" style={{ fontSize: 16 }}>{icon}</div>
                <div>
                  <div style={{ fontWeight: 600, color: '#e2e8f0', fontSize: 14 }}>{title}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>{desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="login-right">
        <div className="login-form">
          <h2 style={{ fontSize: 26, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>Sign In</h2>
          <p style={{ color: '#64748b', marginBottom: 28, fontSize: 14 }}>Access your hospital portal</p>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPass(!showPass)} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontSize: 16 }}>{showPass ? '🙈' : '👁️'}</button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12, fontSize: 15, marginBottom: 16 }} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <button onClick={onRegister} style={{ width: '100%', padding: 10, border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: 14, color: '#374151' }}>
            New patient? <strong style={{ color: '#0ea5e9' }}>Register here</strong>
          </button>
          <div style={{ marginTop: 24, padding: 16, background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 10 }}>Quick Login (Demo)</div>
            {[
              ['👑 Admin', 'admin@mariahospital.com', 'Admin@123'],
              ['👨‍⚕️ Doctor', 'rahul.sharma@mariahospital.com', 'Doctor@123'],
              ['📋 Reception', 'reception@mariahospital.com', 'Staff@123'],
              ['🧑 Patient', 'rajesh@example.com', 'Patient@123'],
            ].map(([label, email, pass]) => (
              <button key={label} onClick={() => quickLogin(email, pass)} style={{ display: 'block', width: '100%', padding: '6px 10px', marginBottom: 4, background: 'white', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12, textAlign: 'left', color: '#374151' }}>
                {label} — {email}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
