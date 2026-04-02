import React, { useState, useEffect } from 'react';
import { staffAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AdminStaff() {
  const [staff, setStaff] = useState([]);
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', password: 'Staff@123', phone: '', gender: '', shift: '' });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const fetch = async () => {
    try { const r = await staffAPI.getAll(); setStaff(r.data.data); } catch { toast.error('Failed'); }
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setSelected(null); setForm({ name: '', email: '', password: 'Staff@123', phone: '', gender: '', shift: '' }); setModal(true); };
  const openEdit = (s) => { setSelected(s); setForm({ ...s, password: '' }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (selected) { await staffAPI.update(selected._id, form); toast.success('Staff updated'); }
      else { await staffAPI.create(form); toast.success('Staff added'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove staff?')) return;
    try { await staffAPI.delete(id); toast.success('Removed'); fetch(); } catch { toast.error('Failed'); }
  };

  return (
    <div className="page-content">
      <div className="card">
        <div className="section-header">
          <div><strong>Reception Staff</strong> <span style={{ color: '#64748b', fontSize: 13 }}>({staff.length} members)</span></div>
          <button className="btn btn-primary" onClick={openAdd}>+ Add Staff</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Staff ID</th><th>Email</th><th>Phone</th><th>Gender</th><th>Shift</th><th>Actions</th></tr></thead>
            <tbody>
              {staff.map(s => (
                <tr key={s._id}>
                  <td style={{ fontWeight: 500 }}>{s.name}</td>
                  <td><span className="badge badge-orange">{s.staffId}</span></td>
                  <td>{s.email}</td>
                  <td>{s.phone || '—'}</td>
                  <td>{s.gender || '—'}</td>
                  <td>{s.shift || '—'}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button className="btn btn-sm btn-secondary" onClick={() => openEdit(s)}>✏️</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s._id)}>🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{selected ? 'Edit Staff' : 'Add Staff Member'}</div>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group"><label>Full Name *</label><input value={form.name} onChange={e => f('name', e.target.value)} required /></div>
                <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={e => f('email', e.target.value)} required /></div>
                <div className="form-group"><label>Password</label><input type="password" value={form.password} onChange={e => f('password', e.target.value)} placeholder="Staff@123" /></div>
                <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => f('phone', e.target.value)} /></div>
                <div className="form-group">
                  <label>Gender</label>
                  <select value={form.gender} onChange={e => f('gender', e.target.value)}>
                    <option value="">Select</option><option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Shift</label>
                  <select value={form.shift} onChange={e => f('shift', e.target.value)}>
                    <option value="">Select Shift</option>
                    <option>Morning (8AM-4PM)</option>
                    <option>Evening (4PM-12AM)</option>
                    <option>Night (12AM-8AM)</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{selected ? 'Update' : 'Add Staff'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
