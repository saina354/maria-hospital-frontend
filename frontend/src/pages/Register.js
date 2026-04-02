import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register({ onLogin }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', gender: '', dateOfBirth: '', bloodGroup: '', address: '', emergencyContact: '', allergies: '' });
  const [loading, setLoading] = useState(false);
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = { ...form, allergies: form.allergies ? form.allergies.split(',').map(s => s.trim()) : [] };
      await register(data);
      toast.success('Registration successful! Welcome to Maria Hospital.');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ background: 'white', borderRadius: 16, padding: 36, width: '100%', maxWidth: 600, boxShadow: '0 4px 24px rgba(0,0,0,0.08)' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🏥</div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a' }}>Patient Registration</h2>
          <p style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>Maria Hospital — Create your patient account</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input placeholder="Rajesh Kumar" value={form.name} onChange={e => f('name', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input type="email" placeholder="rajesh@example.com" value={form.email} onChange={e => f('email', e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password *</label>
              <input type="password" placeholder="Min 6 characters" value={form.password} onChange={e => f('password', e.target.value)} required minLength={6} />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input placeholder="+91 98000 00000" value={form.phone} onChange={e => f('phone', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select value={form.gender} onChange={e => f('gender', e.target.value)}>
                <option value="">Select</option>
                <option>Male</option><option>Female</option><option>Other</option>
              </select>
            </div>
            <div className="form-group">
              <label>Date of Birth</label>
              <input type="date" value={form.dateOfBirth} onChange={e => f('dateOfBirth', e.target.value)} />
            </div>
            <div className="form-group">
              <label>Blood Group</label>
              <select value={form.bloodGroup} onChange={e => f('bloodGroup', e.target.value)}>
                <option value="">Select</option>
                {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(b => <option key={b}>{b}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Emergency Contact</label>
              <input placeholder="+91 98000 00000" value={form.emergencyContact} onChange={e => f('emergencyContact', e.target.value)} />
            </div>
          </div>
          <div className="form-group">
            <label>Address</label>
            <input placeholder="123 Main Street, City" value={form.address} onChange={e => f('address', e.target.value)} />
          </div>
          <div className="form-group">
            <label>Known Allergies (comma separated)</label>
            <input placeholder="Penicillin, Aspirin" value={form.allergies} onChange={e => f('allergies', e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12, fontSize: 15, marginTop: 8 }} disabled={loading}>
            {loading ? 'Creating account...' : 'Create Patient Account'}
          </button>
        </form>
        <button onClick={onLogin} style={{ width: '100%', marginTop: 12, padding: 10, border: '1px solid #e2e8f0', borderRadius: 8, background: 'white', cursor: 'pointer', fontSize: 14, color: '#374151' }}>
          Already registered? <strong style={{ color: '#0ea5e9' }}>Sign In</strong>
        </button>
      </div>
    </div>
  );
}
