import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import Sidebar from '../../components/Sidebar';
import { appointmentsAPI, prescriptionsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const navItems = [
  { id: 'dashboard', icon: '📊', label: 'My Dashboard' },
  { id: 'appointments', icon: '📅', label: 'Appointments' },
  { id: 'patients', icon: '👥', label: 'My Patients' },
  { id: 'prescriptions', icon: '💊', label: 'Prescriptions' },
  { id: 'schedule', icon: '🗓️', label: 'My Schedule' },
];

function DoctorDashboard() {
  const { user } = useAuth();
  const [todayAppts, setTodayAppts] = React.useState([]);
  const [upcomingAppts, setUpcomingAppts] = React.useState([]);

  React.useEffect(() => {
    appointmentsAPI.getToday().then(r => setTodayAppts(r.data.data)).catch(() => {});
    appointmentsAPI.getAll({ limit: 10 }).then(r => setUpcomingAppts(r.data.data)).catch(() => {});
  }, []);

  return (
    <div className="page-content">
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e3a5f)', borderRadius: 16, padding: 28, marginBottom: 20, color: 'white' }}>
        <div style={{ fontSize: 24, fontWeight: 700 }}>Good day, {user?.name}! 👋</div>
        <div style={{ fontSize: 14, color: '#94a3b8', marginTop: 4 }}>{user?.specialization} • {user?.department}</div>
        <div style={{ marginTop: 16, display: 'flex', gap: 24 }}>
          <div><div style={{ fontSize: 28, fontWeight: 700, color: '#38bdf8' }}>{todayAppts.length}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>Today's Appointments</div></div>
          <div><div style={{ fontSize: 28, fontWeight: 700, color: '#34d399' }}>{todayAppts.filter(a => a.status === 'Completed').length}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>Completed</div></div>
          <div><div style={{ fontSize: 28, fontWeight: 700, color: '#fbbf24' }}>{todayAppts.filter(a => a.status === 'Pending').length}</div><div style={{ fontSize: 12, color: '#94a3b8' }}>Pending</div></div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">📅 Today's Appointments</div>
        {todayAppts.length === 0 ? <div className="empty-state"><p>No appointments today</p></div>
        : <div className="table-wrap"><table>
          <thead><tr><th>Time</th><th>Patient</th><th>Type</th><th>Symptoms</th><th>Status</th></tr></thead>
          <tbody>
            {todayAppts.map(a => (
              <tr key={a._id}>
                <td style={{ fontWeight: 600, color: '#0ea5e9' }}>{a.time}</td>
                <td>
                  <div style={{ fontWeight: 500 }}>{a.patient?.name || a.patientName}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{a.patient?.patientId || a.patientId}</div>
                </td>
                <td><span className="badge badge-blue">{a.type}</span></td>
                <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.symptoms || '—'}</td>
                <td><span className={`badge ${a.status === 'Completed' ? 'badge-green' : a.status === 'Pending' ? 'badge-yellow' : 'badge-blue'}`}>{a.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table></div>}
      </div>
    </div>
  );
}

function DoctorAppointments() {
  const [appts, setAppts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [notes, setNotes] = useState('');
  const [prescription, setPrescription] = useState('');

  React.useEffect(() => {
    appointmentsAPI.getAll({ limit: 50 }).then(r => setAppts(r.data.data)).catch(() => {});
  }, []);

  const handleUpdate = async (id, status) => {
    try {
      await appointmentsAPI.updateStatus(id, { status, notes, prescription });
      toast.success('Updated'); setSelected(null); setNotes(''); setPrescription('');
      appointmentsAPI.getAll({ limit: 50 }).then(r => setAppts(r.data.data));
    } catch { toast.error('Failed'); }
  };

  const STATUS_FLOW = { Pending: 'Confirmed', Confirmed: 'In Progress', 'In Progress': 'Completed' };
  const STATUS_COLORS = { Pending: 'badge-yellow', Confirmed: 'badge-blue', 'In Progress': 'badge-purple', Completed: 'badge-green', Cancelled: 'badge-red' };

  return (
    <div className="page-content">
      <div className="card">
        <div className="card-title">📅 My Appointments</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Date & Time</th><th>Patient</th><th>Type</th><th>Symptoms</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {appts.map(a => (
              <tr key={a._id}>
                <td><div style={{ fontWeight: 500 }}>{a.date}</div><div style={{ fontSize: 12, color: '#64748b' }}>{a.time}</div></td>
                <td>
                  <div style={{ fontWeight: 500 }}>{a.patient?.name || a.patientName}</div>
                  <div style={{ fontSize: 11, color: '#64748b' }}>{a.patient?.phone}</div>
                </td>
                <td><span className="badge badge-gray">{a.type}</span></td>
                <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.symptoms || '—'}</td>
                <td><span className={`badge ${STATUS_COLORS[a.status]}`}>{a.status}</span></td>
                <td>
                  {STATUS_FLOW[a.status] && (
                    <button className="btn btn-sm btn-primary" onClick={() => setSelected(a)}>Update</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Update Appointment — {selected.patientName}</div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <div className="form-group"><label>Doctor Notes</label><textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Add clinical notes..." /></div>
            <div className="form-group"><label>Prescription Summary</label><textarea value={prescription} onChange={e => setPrescription(e.target.value)} rows={3} placeholder="Medicines prescribed, dosage..." /></div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Cancel</button>
              {STATUS_FLOW[selected.status] && <button className="btn btn-primary" onClick={() => handleUpdate(selected._id, STATUS_FLOW[selected.status])}>→ Mark as {STATUS_FLOW[selected.status]}</button>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DoctorPatients() {
  const [data, setData] = useState({ appointments: [], totalPatients: 0 });
  React.useEffect(() => {
    import('../../services/api').then(({ doctorsAPI }) => doctorsAPI.getMyPatients().then(r => setData(r.data.data)));
  }, []);

  const unique = {};
  data.appointments?.forEach(a => { if (a.patient?._id) unique[a.patient._id] = a.patient; });
  const patients = Object.values(unique);

  return (
    <div className="page-content">
      <div className="card">
        <div className="card-title">👥 My Patients ({patients.length})</div>
        <div className="table-wrap"><table>
          <thead><tr><th>Patient</th><th>Patient ID</th><th>Phone</th><th>Blood Group</th></tr></thead>
          <tbody>
            {patients.map(p => (
              <tr key={p._id}>
                <td style={{ fontWeight: 500 }}>{p.name}</td>
                <td><span className="badge badge-blue">{p.patientId}</span></td>
                <td>{p.phone || '—'}</td>
                <td><span className="badge badge-red">{p.bloodGroup || '—'}</span></td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>
    </div>
  );
}

function DoctorPrescriptions() {
  const { user } = useAuth();
  const [prescriptions, setPrescriptions] = useState([]);
  const [modal, setModal] = useState(false);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ patient: '', diagnosis: '', medicines: [{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }], advice: '', followUpDate: '' });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  React.useEffect(() => {
    prescriptionsAPI.getAll().then(r => setPrescriptions(r.data.data)).catch(() => {});
    import('../../services/api').then(({ patientsAPI }) => patientsAPI.getAll({ limit: 100 }).then(r => setPatients(r.data.data)));
  }, []);

  const addMed = () => setForm(p => ({ ...p, medicines: [...p.medicines, { name: '', dosage: '', frequency: '', duration: '', instructions: '' }] }));
  const updateMed = (i, k, v) => setForm(p => { const m = [...p.medicines]; m[i][k] = v; return { ...p, medicines: m }; });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await prescriptionsAPI.create(form);
      toast.success('Prescription created'); setModal(false);
      prescriptionsAPI.getAll().then(r => setPrescriptions(r.data.data));
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  return (
    <div className="page-content">
      <div className="card">
        <div className="section-header">
          <div className="card-title">💊 Prescriptions</div>
          <button className="btn btn-primary" onClick={() => setModal(true)}>+ New Prescription</button>
        </div>
        <div className="table-wrap"><table>
          <thead><tr><th>ID</th><th>Patient</th><th>Diagnosis</th><th>Medicines</th><th>Follow-up</th><th>Date</th></tr></thead>
          <tbody>
            {prescriptions.map(p => (
              <tr key={p._id}>
                <td><span className="badge badge-gray">{p.prescriptionId}</span></td>
                <td style={{ fontWeight: 500 }}>{p.patient?.name}</td>
                <td>{p.diagnosis}</td>
                <td>{p.medicines?.length} medicine(s)</td>
                <td>{p.followUpDate ? new Date(p.followUpDate).toLocaleDateString() : '—'}</td>
                <td>{new Date(p.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: 700 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">💊 New Prescription</div>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Patient *</label>
                  <select value={form.patient} onChange={e => f('patient', e.target.value)} required>
                    <option value="">Select Patient</option>
                    {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.patientId})</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Diagnosis *</label><input value={form.diagnosis} onChange={e => f('diagnosis', e.target.value)} required /></div>
              </div>
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><label style={{ fontWeight: 600, fontSize: 13 }}>Medicines</label><button type="button" className="btn btn-sm btn-secondary" onClick={addMed}>+ Add</button></div>
                {form.medicines.map((m, i) => (
                  <div key={i} style={{ background: '#f8fafc', borderRadius: 8, padding: 12, marginBottom: 8, display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 8 }}>
                    <input placeholder="Medicine name" value={m.name} onChange={e => updateMed(i, 'name', e.target.value)} style={{ padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13 }} />
                    <input placeholder="Dosage" value={m.dosage} onChange={e => updateMed(i, 'dosage', e.target.value)} style={{ padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13 }} />
                    <input placeholder="Frequency" value={m.frequency} onChange={e => updateMed(i, 'frequency', e.target.value)} style={{ padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13 }} />
                    <input placeholder="Duration" value={m.duration} onChange={e => updateMed(i, 'duration', e.target.value)} style={{ padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 13 }} />
                  </div>
                ))}
              </div>
              <div className="form-grid">
                <div className="form-group"><label>Advice</label><textarea value={form.advice} onChange={e => f('advice', e.target.value)} rows={2} /></div>
                <div className="form-group"><label>Follow-up Date</label><input type="date" value={form.followUpDate} onChange={e => f('followUpDate', e.target.value)} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Prescription</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function DoctorSchedule() {
  const { user } = useAuth();
  const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
  return (
    <div className="page-content">
      <div className="card">
        <div className="card-title">🗓️ Weekly Schedule</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 12 }}>
          {days.map(d => (
            <div key={d} style={{ textAlign: 'center', padding: 16, background: user?.schedule?.[d] === 'OFF' ? '#f8fafc' : '#f0fdf4', borderRadius: 10, border: `1px solid ${user?.schedule?.[d] === 'OFF' ? '#e2e8f0' : '#86efac'}` }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: 6 }}>{d.slice(0,3)}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: user?.schedule?.[d] === 'OFF' ? '#94a3b8' : '#16a34a' }}>{user?.schedule?.[d] || 'OFF'}</div>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 20, padding: 16, background: '#f8fafc', borderRadius: 10 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Contact admin to update schedule</div>
          <div className="info-grid">
            <div className="info-item"><label>Department</label><span>{user?.department}</span></div>
            <div className="info-item"><label>Consultation Fee</label><span>₹{user?.consultationFee}</span></div>
            <div className="info-item"><label>Qualification</label><span>{user?.qualification}</span></div>
            <div className="info-item"><label>Experience</label><span>{user?.experience}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DoctorApp() {
  const [page, setPage] = useState('dashboard');
  const pages = { dashboard: <DoctorDashboard />, appointments: <DoctorAppointments />, patients: <DoctorPatients />, prescriptions: <DoctorPrescriptions />, schedule: <DoctorSchedule /> };
  return (
    <div className="app-layout">
      <Sidebar items={navItems} active={page} onNavigate={setPage} />
      <div className="main-content">
        <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{navItems.find(n => n.id === page)?.icon} {navItems.find(n => n.id === page)?.label}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Maria Hospital — Doctor Portal</div>
        </div>
        <div className="fade-in" key={page}>{pages[page]}</div>
      </div>
    </div>
  );
}
