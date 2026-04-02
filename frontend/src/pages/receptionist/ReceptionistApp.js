import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { appointmentsAPI, patientsAPI, doctorsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const navItems = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'appointments', icon: '📅', label: 'Appointments' },
  { id: 'book', icon: '➕', label: 'Book Appointment' },
  { id: 'patients', icon: '👥', label: 'Patients' },
  { id: 'doctors', icon: '👨‍⚕️', label: 'Doctors' },
];

function ReceptionDashboard() {
  const { user } = useAuth();
  const [todayAppts, setTodayAppts] = useState([]);

  useEffect(() => {
    appointmentsAPI.getToday().then(r => setTodayAppts(r.data.data)).catch(() => {});
  }, []);

  return (
    <div className="page-content">
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)', borderRadius: 16, padding: 28, marginBottom: 20, color: 'white' }}>
        <div style={{ fontSize: 22, fontWeight: 700 }}>Welcome, {user?.name}! 📋</div>
        <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 4 }}>Receptionist • {user?.shift}</div>
        <div style={{ marginTop: 16, display: 'flex', gap: 24 }}>
          <div><div style={{ fontSize: 26, fontWeight: 700, color: '#38bdf8' }}>{todayAppts.length}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>Today's Appointments</div></div>
          <div><div style={{ fontSize: 26, fontWeight: 700, color: '#34d399' }}>{todayAppts.filter(a => a.status === 'Confirmed').length}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>Confirmed</div></div>
          <div><div style={{ fontSize: 26, fontWeight: 700, color: '#fbbf24' }}>{todayAppts.filter(a => a.status === 'Pending').length}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>Pending</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">📅 Today's Appointments</div>
        {todayAppts.length === 0 ? <div className="empty-state"><p>No appointments today</p></div>
        : <div className="table-wrap"><table>
          <thead><tr><th>Time</th><th>Patient</th><th>Doctor</th><th>Department</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {todayAppts.map(a => (
              <tr key={a._id}>
                <td style={{ fontWeight: 600, color: '#0ea5e9' }}>{a.time}</td>
                <td>
                  <div style={{ fontWeight: 500 }}>{a.patient?.name || a.patientName}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{a.patient?.phone}</div>
                </td>
                <td>{a.doctor?.name || a.doctorName}</td>
                <td>{a.department}</td>
                <td><span className="badge badge-blue">{a.type}</span></td>
                <td><span className={`badge ${a.status === 'Confirmed' ? 'badge-green' : a.status === 'Pending' ? 'badge-yellow' : 'badge-gray'}`}>{a.status}</span></td>
                <td>
                  {a.status === 'Pending' && (
                    <button className="btn btn-sm btn-success" onClick={async () => {
                      try { await appointmentsAPI.updateStatus(a._id, { status: 'Confirmed' }); toast.success('Confirmed'); appointmentsAPI.getToday().then(r => setTodayAppts(r.data.data)); }
                      catch { toast.error('Failed'); }
                    }}>Confirm</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>}
      </div>
    </div>
  );
}

function ReceptionAppointments() {
  const [appts, setAppts] = useState([]);
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');
  const STATUS_COLORS = { Pending: 'badge-yellow', Confirmed: 'badge-blue', 'In Progress': 'badge-purple', Completed: 'badge-green', Cancelled: 'badge-red' };

  useEffect(() => { appointmentsAPI.getAll({ date, status, limit: 50 }).then(r => setAppts(r.data.data)).catch(() => {}); }, [date, status]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel appointment?')) return;
    try { await appointmentsAPI.cancel(id); toast.success('Cancelled'); setAppts(p => p.map(a => a._id === id ? { ...a, status: 'Cancelled' } : a)); }
    catch { toast.error('Failed'); }
  };

  return (
    <div className="page-content">
      <div className="card">
        <div className="section-header">
          <strong>All Appointments</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13 }} />
            <select value={status} onChange={e => setStatus(e.target.value)} style={{ padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13 }}>
              <option value="">All Status</option>
              {['Pending','Confirmed','In Progress','Completed','Cancelled'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Appt ID</th><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Status</th><th>Fee</th><th>Actions</th></tr></thead>
          <tbody>
            {appts.map(a => (
              <tr key={a._id}>
                <td><span className="badge badge-gray">{a.appointmentId}</span></td>
                <td><div style={{ fontWeight: 500 }}>{a.patient?.name || a.patientName}</div><div style={{ fontSize: 11, color: '#64748b' }}>{a.patient?.phone}</div></td>
                <td>{a.doctor?.name || a.doctorName}</td>
                <td><div style={{ fontWeight: 500 }}>{a.date}</div><div style={{ fontSize: 12, color: '#64748b' }}>{a.time}</div></td>
                <td><span className={`badge ${STATUS_COLORS[a.status]}`}>{a.status}</span></td>
                <td>₹{a.fee || 0}</td>
                <td>
                  {!['Cancelled','Completed'].includes(a.status) && <button className="btn btn-sm btn-danger" onClick={() => handleCancel(a._id)}>Cancel</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}

function ReceptionBook() {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState({ patientId: '', doctorId: '', department: '', date: '', time: '', type: 'Consultation', symptoms: '' });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  useEffect(() => {
    patientsAPI.getAll({ limit: 100 }).then(r => setPatients(r.data.data)).catch(() => {});
    doctorsAPI.getAll({}).then(r => setDoctors(r.data.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await appointmentsAPI.create(form);
      toast.success('Appointment booked!');
      setForm({ patientId: '', doctorId: '', department: '', date: '', time: '', type: 'Consultation', symptoms: '' });
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="page-content">
      <div className="card" style={{ maxWidth: 620 }}>
        <div className="card-title">📅 Book Appointment</div>
        <form onSubmit={handleSubmit}>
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
              <select value={form.doctorId} onChange={e => { const doc = doctors.find(d => d._id === e.target.value); f('doctorId', e.target.value); if (doc) f('department', doc.department); }} required>
                <option value="">Select Doctor</option>
                {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialization}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Department</label><input value={form.department} readOnly /></div>
            <div className="form-group">
              <label>Type</label>
              <select value={form.type} onChange={e => f('type', e.target.value)}>
                {['Consultation','Follow-up','Emergency','Routine Checkup'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group"><label>Date *</label><input type="date" value={form.date} onChange={e => f('date', e.target.value)} required /></div>
            <div className="form-group">
              <label>Time *</label>
              <select value={form.time} onChange={e => f('time', e.target.value)} required>
                <option value="">Select</option>
                {['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group"><label>Symptoms / Reason</label><textarea value={form.symptoms} onChange={e => f('symptoms', e.target.value)} rows={3} /></div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 12 }}>Book Appointment</button>
        </form>
      </div>
    </div>
  );
}

function ReceptionPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  useEffect(() => { patientsAPI.getAll({ search, limit: 30 }).then(r => setPatients(r.data.data)).catch(() => {}); }, [search]);
  return (
    <div className="page-content">
      <div className="card">
        <div className="section-header">
          <strong>Patients ({patients.length})</strong>
          <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, width: 280 }} />
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>Name</th><th>Patient ID</th><th>Phone</th><th>Blood Group</th><th>Gender</th></tr></thead>
          <tbody>
            {patients.map(p => (
              <tr key={p._id}>
                <td><div style={{ fontWeight: 500 }}>{p.name}</div><div style={{ fontSize: 11, color: '#64748b' }}>{p.email}</div></td>
                <td><span className="badge badge-blue">{p.patientId}</span></td>
                <td>{p.phone || '—'}</td>
                <td><span className="badge badge-red">{p.bloodGroup || '—'}</span></td>
                <td>{p.gender || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}

function ReceptionDoctors() {
  const [doctors, setDoctors] = useState([]);
  useEffect(() => { doctorsAPI.getAll({}).then(r => setDoctors(r.data.data)).catch(() => {}); }, []);
  return (
    <div className="page-content">
      <div className="card">
        <div className="card-title">👨‍⚕️ Doctors ({doctors.length})</div>
        <div className="doctor-grid">
          {doctors.map(d => (
            <div key={d._id} className="doctor-card">
              <div style={{ display: 'flex', gap: 12, marginBottom: 10 }}>
                <div className="doctor-avatar">{d.name?.charAt(0)}</div>
                <div>
                  <div style={{ fontWeight: 600 }}>{d.name}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{d.specialization}</div>
                  <span className={`badge ${d.available ? 'badge-green' : 'badge-red'}`}>{d.available ? 'Available' : 'Unavailable'}</span>
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#374151' }}>
                <div>Dept: {d.department}</div>
                <div>Fee: ₹{d.consultationFee}</div>
                <div style={{ marginTop: 6 }}>
                  {['mon','tue','wed','thu','fri','sat','sun'].map((day, i) => {
                    const full = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'][i];
                    return d.schedule?.[full] !== 'OFF' ? <span key={day} style={{ display: 'inline-block', background: '#f0fdf4', color: '#16a34a', borderRadius: 4, padding: '2px 6px', fontSize: 10, marginRight: 3, marginBottom: 2 }}>{day}</span> : null;
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ReceptionistApp() {
  const [page, setPage] = useState('dashboard');
  const pages = { dashboard: <ReceptionDashboard />, appointments: <ReceptionAppointments />, book: <ReceptionBook />, patients: <ReceptionPatients />, doctors: <ReceptionDoctors /> };
  return (
    <div className="app-layout">
      <Sidebar items={navItems} active={page} onNavigate={setPage} />
      <div className="main-content">
        <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{navItems.find(n => n.id === page)?.icon} {navItems.find(n => n.id === page)?.label}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Maria Hospital — Reception</div>
        </div>
        <div className="fade-in" key={page}>{pages[page]}</div>
      </div>
    </div>
  );
}
