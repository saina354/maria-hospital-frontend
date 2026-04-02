import React, { useState, useEffect } from 'react';
import { appointmentsAPI, patientsAPI, doctorsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_FLOW = { Pending: 'Confirmed', Confirmed: 'In Progress', 'In Progress': 'Completed' };
const STATUS_COLORS = { Pending: 'badge-yellow', Confirmed: 'badge-blue', 'In Progress': 'badge-purple', Completed: 'badge-green', Cancelled: 'badge-red' };

export default function AdminAppointments() {
  const [appts, setAppts] = useState([]);
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState(false);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ patientId: '', doctorId: '', department: '', date: '', time: '', type: 'Consultation', symptoms: '', notes: '' });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const fetch = async () => {
    try {
      const r = await appointmentsAPI.getAll({ date, status, limit: 50 });
      setAppts(r.data.data);
    } catch { toast.error('Failed to load'); }
  };

  useEffect(() => { fetch(); }, [date, status]);

  const openModal = async () => {
    const [pr, dr] = await Promise.all([patientsAPI.getAll({ limit: 100 }), doctorsAPI.getAll({})]);
    setPatients(pr.data.data); setDoctors(dr.data.data);
    setForm({ patientId: '', doctorId: '', department: '', date: '', time: '', type: 'Consultation', symptoms: '', notes: '' });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await appointmentsAPI.create(form);
      toast.success('Appointment booked successfully');
      setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleStatus = async (id, newStatus) => {
    try { await appointmentsAPI.updateStatus(id, { status: newStatus }); toast.success('Status updated'); fetch(); }
    catch { toast.error('Failed'); }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try { await appointmentsAPI.cancel(id); toast.success('Cancelled'); fetch(); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="page-content">
      <div className="card">
        <div className="section-header">
          <div><strong>Appointments</strong></div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
            <select value={status} onChange={e => setStatus(e.target.value)} style={{ padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13 }}>
              <option value="">All Status</option>
              {['Pending','Confirmed','In Progress','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-secondary btn-sm" onClick={() => { setDate(''); setStatus(''); }}>Clear</button>
            <button className="btn btn-primary" onClick={openModal}>+ Book Appointment</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Appt ID</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Date & Time</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {appts.length === 0 ? <tr><td colSpan={8} className="empty-state">No appointments found</td></tr>
              : appts.map(a => (
                <tr key={a._id}>
                  <td><span className="badge badge-gray">{a.appointmentId}</span></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{a.patient?.name || a.patientName}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{a.patient?.patientId || a.patientId}</div>
                  </td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{a.doctor?.name || a.doctorName}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{a.doctor?.specialization}</div>
                  </td>
                  <td>{a.department}</td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{a.date}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{a.time}</div>
                  </td>
                  <td><span className="badge badge-gray">{a.type}</span></td>
                  <td><span className={`badge ${STATUS_COLORS[a.status]}`}>{a.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {STATUS_FLOW[a.status] && (
                        <button className="btn btn-sm btn-success" onClick={() => handleStatus(a._id, STATUS_FLOW[a.status])}>
                          → {STATUS_FLOW[a.status]}
                        </button>
                      )}
                      {a.status !== 'Cancelled' && a.status !== 'Completed' && (
                        <button className="btn btn-sm btn-danger" onClick={() => handleCancel(a._id)}>Cancel</button>
                      )}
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
              <div className="modal-title">📅 Book Appointment</div>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient *</label>
                  <select value={form.patientId} onChange={e => f('patientId', e.target.value)} required>
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.patientId})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Doctor *</label>
                  <select value={form.doctorId} onChange={e => { f('doctorId', e.target.value); const doc = doctors.find(d => d._id === e.target.value); if (doc) f('department', doc.department); }} required>
                    <option value="">Select Doctor</option>
                    {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input value={form.department} onChange={e => f('department', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Type</label>
                  <select value={form.type} onChange={e => f('type', e.target.value)}>
                    {['Consultation','Follow-up','Emergency','Routine Checkup','Surgery'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date *</label>
                  <input type="date" value={form.date} onChange={e => f('date', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Time *</label>
                  <input type="time" value={form.time} onChange={e => { const [h, m] = e.target.value.split(':'); const hr = parseInt(h); f('time', `${hr > 12 ? hr-12 : hr || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`); }} required />
                </div>
              </div>
              <div className="form-group">
                <label>Symptoms / Reason</label>
                <textarea value={form.symptoms} onChange={e => f('symptoms', e.target.value)} rows={3} placeholder="Describe symptoms..." />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Book Appointment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
