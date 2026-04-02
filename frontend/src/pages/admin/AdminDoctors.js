import React, { useState, useEffect } from 'react';
import { doctorsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const DEPTS = ['Cardiology','Neurology','Orthopedics','Pediatrics','Surgery','Gynecology','Dermatology','ENT','Ophthalmology','Psychiatry','General Medicine','Radiology'];
const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name:'', email:'', password:'Doctor@123', phone:'', gender:'', specialization:'', department:'', qualification:'', experience:'', consultationFee:'', schedule: DAYS.reduce((a,d) => ({...a,[d]:'OFF'}), {}) });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const fetch = async () => {
    try { const r = await doctorsAPI.getAll({ search }); setDoctors(r.data.data); } catch { toast.error('Failed to load'); }
  };
  useEffect(() => { fetch(); }, [search]);

  const openAdd = () => { setSelected(null); setForm({ name:'', email:'', password:'Doctor@123', phone:'', gender:'', specialization:'', department:'', qualification:'', experience:'', consultationFee:'', schedule: DAYS.reduce((a,d) => ({...a,[d]:'OFF'}), {}) }); setModal(true); };
  const openEdit = (d) => { setSelected(d); setForm({ ...d, password: '' }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (selected) { await doctorsAPI.update(selected._id, form); toast.success('Doctor updated'); }
      else { await doctorsAPI.create(form); toast.success('Doctor added successfully'); }
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this doctor?')) return;
    try { await doctorsAPI.delete(id); toast.success('Doctor removed'); fetch(); } catch { toast.error('Failed'); }
  };

  return (
    <div className="page-content">
      <div className="section-header">
        <div><strong>Doctors</strong> <span style={{ color: '#64748b', fontSize: 13 }}>({doctors.length} total)</span></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input placeholder="Search doctors..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} />
          <button className="btn btn-primary" onClick={openAdd}>+ Add Doctor</button>
        </div>
      </div>
      <div className="doctor-grid">
        {doctors.map(d => (
          <div key={d._id} className="doctor-card">
            <div style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
              <div className="doctor-avatar">{d.name?.charAt(0)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{d.name}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{d.specialization}</div>
                <div style={{ fontSize: 12, color: '#94a3b8' }}>{d.doctorId}</div>
              </div>
              <div>
                <span className={`badge ${d.available ? 'badge-green' : 'badge-red'}`}>{d.available ? 'Available' : 'Busy'}</span>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12, color: '#374151', marginBottom: 12 }}>
              <div><span style={{ color: '#64748b' }}>Dept: </span>{d.department}</div>
              <div><span style={{ color: '#64748b' }}>Exp: </span>{d.experience}</div>
              <div><span style={{ color: '#64748b' }}>Qual: </span>{d.qualification}</div>
              <div><span style={{ color: '#64748b' }}>Fee: </span>₹{d.consultationFee}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-sm btn-secondary" style={{ flex: 1 }} onClick={() => openEdit(d)}>✏️ Edit</button>
              <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d._id)}>🗑️</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: 700 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{selected ? 'Edit Doctor' : 'Add New Doctor'}</div>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group"><label>Full Name *</label><input value={form.name} onChange={e => f('name', e.target.value)} required /></div>
                <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={e => f('email', e.target.value)} required /></div>
                <div className="form-group"><label>Password {selected ? '(leave blank)' : '*'}</label><input type="password" value={form.password} onChange={e => f('password', e.target.value)} placeholder="Doctor@123" /></div>
                <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => f('phone', e.target.value)} /></div>
                <div className="form-group"><label>Gender</label><select value={form.gender} onChange={e => f('gender', e.target.value)}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
                <div className="form-group"><label>Specialization *</label><input value={form.specialization} onChange={e => f('specialization', e.target.value)} required /></div>
                <div className="form-group"><label>Department *</label><select value={form.department} onChange={e => f('department', e.target.value)} required><option value="">Select</option>{DEPTS.map(d => <option key={d}>{d}</option>)}</select></div>
                <div className="form-group"><label>Qualification</label><input value={form.qualification} onChange={e => f('qualification', e.target.value)} placeholder="MBBS, MD" /></div>
                <div className="form-group"><label>Experience</label><input value={form.experience} onChange={e => f('experience', e.target.value)} placeholder="10 years" /></div>
                <div className="form-group"><label>Consultation Fee (₹)</label><input type="number" value={form.consultationFee} onChange={e => f('consultationFee', e.target.value)} /></div>
              </div>
              <div className="form-group">
                <label>Weekly Schedule</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                  {DAYS.map(day => (
                    <div key={day}>
                      <div style={{ fontSize: 11, color: '#64748b', marginBottom: 3, textTransform: 'capitalize' }}>{day}</div>
                      <input value={form.schedule?.[day] || 'OFF'} onChange={e => setForm(p => ({ ...p, schedule: { ...p.schedule, [day]: e.target.value } }))} placeholder="9AM-5PM or OFF" style={{ width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12 }} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{selected ? 'Update Doctor' : 'Add Doctor'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
