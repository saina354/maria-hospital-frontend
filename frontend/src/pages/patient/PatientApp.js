import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { patientsAPI, appointmentsAPI, doctorsAPI, billingAPI, prescriptionsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const navItems = [
  { id: 'dashboard', icon: '🏠', label: 'My Dashboard' },
  { id: 'appointments', icon: '📅', label: 'My Appointments' },
  { id: 'book', icon: '➕', label: 'Book Appointment' },
  { id: 'prescriptions', icon: '💊', label: 'Prescriptions' },
  { id: 'bills', icon: '💰', label: 'My Bills' },
  { id: 'profile', icon: '👤', label: 'My Profile' },
];

function PatientDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ appointments: [], prescriptions: [], bills: [] });

  useEffect(() => {
    patientsAPI.getMyProfile().then(r => setData(r.data.data)).catch(() => {});
  }, []);

  const upcoming = data.appointments?.filter(a => a.status !== 'Cancelled' && a.status !== 'Completed') || [];
  const pendingBills = data.bills?.filter(b => b.paymentStatus === 'Pending') || [];

  return (
    <div className="page-content">
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #164e63)', borderRadius: 16, padding: 28, marginBottom: 20, color: 'white' }}>
        <div style={{ fontSize: 22, fontWeight: 700 }}>Welcome, {user?.name}! 🌟</div>
        <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Patient ID: {user?.patientId}</div>
        <div style={{ marginTop: 16, display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {[['📅', upcoming.length, 'Upcoming Appts'], ['💊', data.prescriptions?.length || 0, 'Prescriptions'], ['💰', pendingBills.length, 'Pending Bills']].map(([icon, val, label]) => (
            <div key={label}><div style={{ fontSize: 26, fontWeight: 700, color: '#38bdf8' }}>{icon} {val}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>{label}</div></div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card">
          <div className="card-title">📅 Upcoming Appointments</div>
          {upcoming.length === 0 ? <div className="empty-state"><p>No upcoming appointments</p></div>
          : upcoming.slice(0, 5).map(a => (
            <div key={a._id} style={{ padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{a.doctor?.name || a.doctorName}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{a.department}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0ea5e9' }}>{a.date}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{a.time}</div>
                </div>
              </div>
              <span className={`badge ${a.status === 'Confirmed' ? 'badge-green' : 'badge-yellow'}`} style={{ marginTop: 4 }}>{a.status}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-title">👤 My Profile</div>
          <div style={{ display: 'flex', flex: 'column', gap: 10 }}>
            {[['Blood Group', user?.bloodGroup || '—'], ['Phone', user?.phone || '—'], ['Gender', user?.gender || '—'], ['Emergency', user?.emergencyContact || '—']].map(([l, v]) => (
              <div key={l} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f1f5f9' }}>
                <span style={{ fontSize: 13, color: '#64748b' }}>{l}</span>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PatientAppointments() {
  const [appts, setAppts] = useState([]);

  useEffect(() => {
    appointmentsAPI.getAll({ limit: 50 }).then(r => setAppts(r.data.data)).catch(() => {});
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel appointment?')) return;
    try { await appointmentsAPI.cancel(id); toast.success('Cancelled'); setAppts(p => p.map(a => a._id === id ? { ...a, status: 'Cancelled' } : a)); }
    catch { toast.error('Failed'); }
  };

  const STATUS_COLORS = { Pending: 'badge-yellow', Confirmed: 'badge-blue', 'In Progress': 'badge-purple', Completed: 'badge-green', Cancelled: 'badge-red' };

  return (
    <div className="page-content">
      <div className="card">
        <div className="card-title">📅 My Appointments</div>
        {appts.length === 0 ? <div className="empty-state"><p>No appointments yet</p></div>
        : <div className="table-wrap"><table>
          <thead><tr><th>Appt ID</th><th>Doctor</th><th>Department</th><th>Date & Time</th><th>Type</th><th>Status</th><th>Fee</th><th>Actions</th></tr></thead>
          <tbody>
            {appts.map(a => (
              <tr key={a._id}>
                <td><span className="badge badge-gray">{a.appointmentId}</span></td>
                <td>
                  <div style={{ fontWeight: 500 }}>{a.doctor?.name || a.doctorName}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{a.doctor?.specialization}</div>
                </td>
                <td>{a.department}</td>
                <td><div style={{ fontWeight: 500 }}>{a.date}</div><div style={{ fontSize: 12, color: '#64748b' }}>{a.time}</div></td>
                <td><span className="badge badge-gray">{a.type}</span></td>
                <td><span className={`badge ${STATUS_COLORS[a.status]}`}>{a.status}</span></td>
                <td>₹{a.fee || 0}</td>
                <td>{!['Cancelled','Completed'].includes(a.status) && <button className="btn btn-sm btn-danger" onClick={() => handleCancel(a._id)}>Cancel</button>}</td>
              </tr>
            ))}
          </tbody>
        </table></div>}
      </div>
    </div>
  );
}

function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ doctorId: '', department: '', date: '', time: '', type: 'Consultation', symptoms: '' });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => { doctorsAPI.getAll({ available: true }).then(r => setDoctors(r.data.data)).catch(() => {}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await appointmentsAPI.create(form);
      toast.success('Appointment booked successfully! ✅');
      setSubmitted(true);
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to book'); }
  };

  if (submitted) return (
    <div className="page-content">
      <div className="card" style={{ textAlign: 'center', padding: 48 }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Appointment Booked!</div>
        <div style={{ color: '#64748b', marginBottom: 24 }}>Your appointment has been scheduled. You will receive confirmation shortly.</div>
        <button className="btn btn-primary" onClick={() => setSubmitted(false)}>Book Another</button>
      </div>
    </div>
  );

  return (
    <div className="page-content">
      <div className="card" style={{ maxWidth: 600 }}>
        <div className="card-title">📅 Book New Appointment</div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Select Doctor *</label>
            <select value={form.doctorId} onChange={e => { const doc = doctors.find(d => d._id === e.target.value); f('doctorId', e.target.value); if (doc) f('department', doc.department); }} required>
              <option value="">Choose a doctor</option>
              {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization} (₹{d.consultationFee})</option>)}
            </select>
          </div>
          {form.doctorId && (
            <div style={{ background: '#f0fdf4', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13 }}>
              {(() => { const doc = doctors.find(d => d._id === form.doctorId); return doc ? (
                <div>
                  <strong>{doc.name}</strong> • {doc.department}<br />
                  <span style={{ color: '#64748b' }}>Schedule: </span>
                  {['mon','tue','wed','thu','fri','sat','sun'].map((d, i) => {
                    const full = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'][i];
                    return doc.schedule?.[full] !== 'OFF' ? <span key={d} style={{ marginRight: 8 }}>{d.charAt(0).toUpperCase()+d.slice(1)}: {doc.schedule?.[full]}</span> : null;
                  })}
                </div>
              ) : null; })()}
            </div>
          )}
          <div className="form-grid">
            <div className="form-group">
              <label>Appointment Type</label>
              <select value={form.type} onChange={e => f('type', e.target.value)}>
                {['Consultation','Follow-up','Emergency','Routine Checkup'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Department</label><input value={form.department} readOnly /></div>
            <div className="form-group"><label>Preferred Date *</label><input type="date" value={form.date} onChange={e => f('date', e.target.value)} required min={new Date().toISOString().split('T')[0]} /></div>
            <div className="form-group">
              <label>Preferred Time *</label>
              <select value={form.time} onChange={e => f('time', e.target.value)} required>
                <option value="">Select Time</option>
                {['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Symptoms / Reason for Visit</label>
            <textarea value={form.symptoms} onChange={e => f('symptoms', e.target.value)} rows={3} placeholder="Describe your symptoms or reason for visiting..." />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>Book Appointment</button>
        </form>
      </div>
    </div>
  );
}

function PatientPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => { prescriptionsAPI.getAll().then(r => setPrescriptions(r.data.data)).catch(() => {}); }, []);

  return (
    <div className="page-content">
      <div className="card">
        <div className="card-title">💊 My Prescriptions</div>
        {prescriptions.length === 0 ? <div className="empty-state"><p>No prescriptions yet</p></div>
        : <div className="table-wrap"><table>
          <thead><tr><th>ID</th><th>Doctor</th><th>Diagnosis</th><th>Medicines</th><th>Follow-up</th><th>Date</th><th>Actions</th></tr></thead>
          <tbody>
            {prescriptions.map(p => (
              <tr key={p._id}>
                <td><span className="badge badge-gray">{p.prescriptionId}</span></td>
                <td style={{ fontWeight: 500 }}>{p.doctor?.name}</td>
                <td>{p.diagnosis}</td>
                <td>{p.medicines?.length} medicine(s)</td>
                <td>{p.followUpDate ? new Date(p.followUpDate).toLocaleDateString() : '—'}</td>
                <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                <td><button className="btn btn-sm btn-secondary" onClick={() => setSelected(p)}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table></div>}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">💊 Prescription — {selected.prescriptionId}</div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 13, color: '#64748b' }}>Prescribed by</div>
              <div style={{ fontWeight: 600 }}>{selected.doctor?.name}</div>
              <div style={{ fontWeight: 600, color: '#dc2626', marginTop: 8 }}>Diagnosis: {selected.diagnosis}</div>
            </div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 8 }}>Medicines:</div>
              {selected.medicines?.map((m, i) => (
                <div key={i} style={{ background: '#f8fafc', borderRadius: 8, padding: 12, marginBottom: 8 }}>
                  <div style={{ fontWeight: 500 }}>{m.name}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{m.dosage} • {m.frequency} • {m.duration}</div>
                  {m.instructions && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>{m.instructions}</div>}
                </div>
              ))}
            </div>
            {selected.advice && <div style={{ marginTop: 12, padding: 12, background: '#fef9c3', borderRadius: 8 }}><strong>Advice: </strong>{selected.advice}</div>}
            {selected.followUpDate && <div style={{ marginTop: 8, fontSize: 13, color: '#0ea5e9' }}>Follow-up: {new Date(selected.followUpDate).toLocaleDateString()}</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function PatientBills() {
  const [bills, setBills] = useState([]);
  useEffect(() => { billingAPI.getMyBills().then(r => setBills(r.data.data)).catch(() => {}); }, []);
  const PAY_COLORS = { Pending: 'badge-yellow', Partial: 'badge-orange', Paid: 'badge-green', Overdue: 'badge-red' };
  return (
    <div className="page-content">
      <div className="card">
        <div className="card-title">💰 My Bills</div>
        {bills.length === 0 ? <div className="empty-state"><p>No bills yet</p></div>
        : <div className="table-wrap"><table>
          <thead><tr><th>Bill ID</th><th>Amount</th><th>Discount</th><th>Final</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>
            {bills.map(b => (
              <tr key={b._id}>
                <td><span className="badge badge-gray">{b.billId}</span></td>
                <td>₹{b.totalAmount?.toLocaleString()}</td>
                <td>{b.discount ? `₹${b.discount}` : '—'}</td>
                <td style={{ fontWeight: 600 }}>₹{b.finalAmount?.toLocaleString()}</td>
                <td>{b.paymentMethod}</td>
                <td><span className={`badge ${PAY_COLORS[b.paymentStatus]}`}>{b.paymentStatus}</span></td>
                <td>{new Date(b.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table></div>}
      </div>
    </div>
  );
}

function PatientProfile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '', emergencyContact: user?.emergencyContact || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  const handleProfile = async (e) => {
    e.preventDefault();
    try {
      const r = await import('../../services/api').then(({ authAPI }) => authAPI.updateProfile(form));
      setUser(r.data.user); localStorage.setItem('mh_user', JSON.stringify(r.data.user));
      toast.success('Profile updated');
    } catch { toast.error('Failed'); }
  };

  const handlePw = async (e) => {
    e.preventDefault();
    try {
      await import('../../services/api').then(({ authAPI }) => authAPI.changePassword(pwForm));
      toast.success('Password changed'); setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="page-content">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card">
          <div className="card-title">👤 Personal Information</div>
          <div style={{ marginBottom: 16, textAlign: 'center' }}>
            <div className="user-avatar" style={{ width: 64, height: 64, fontSize: 24, margin: '0 auto 8px' }}>{user?.name?.charAt(0)}</div>
            <div style={{ fontWeight: 600 }}>{user?.name}</div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{user?.patientId}</div>
            {user?.bloodGroup && <span className="badge badge-red" style={{ marginTop: 4 }}>{user.bloodGroup}</span>}
          </div>
          <form onSubmit={handleProfile}>
            <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} /></div>
            <div className="form-group"><label>Address</label><input value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} /></div>
            <div className="form-group"><label>Emergency Contact</label><input value={form.emergencyContact} onChange={e => setForm(p => ({ ...p, emergencyContact: e.target.value }))} /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Update Profile</button>
          </form>
        </div>
        <div className="card">
          <div className="card-title">🔐 Change Password</div>
          <form onSubmit={handlePw}>
            <div className="form-group"><label>Current Password</label><input type="password" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} required /></div>
            <div className="form-group"><label>New Password</label><input type="password" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} required minLength={6} /></div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Change Password</button>
          </form>
          <div style={{ marginTop: 20, padding: 12, background: '#f0fdf4', borderRadius: 8, fontSize: 13, color: '#16a34a' }}>
            <strong>Medical Info</strong><br />
            Blood Group: {user?.bloodGroup || '—'}<br />
            Allergies: {user?.allergies?.join(', ') || 'None'}<br />
            Medical History: {user?.medicalHistory?.join(', ') || 'None'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PatientApp() {
  const [page, setPage] = useState('dashboard');
  const pages = { dashboard: <PatientDashboard />, appointments: <PatientAppointments />, book: <BookAppointment />, prescriptions: <PatientPrescriptions />, bills: <PatientBills />, profile: <PatientProfile /> };
  return (
    <div className="app-layout">
      <Sidebar items={navItems} active={page} onNavigate={setPage} />
      <div className="main-content">
        <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{navItems.find(n => n.id === page)?.icon} {navItems.find(n => n.id === page)?.label}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Maria Hospital — Patient Portal</div>
        </div>
        <div className="fade-in" key={page}>{pages[page]}</div>
      </div>
    </div>
  );
}
