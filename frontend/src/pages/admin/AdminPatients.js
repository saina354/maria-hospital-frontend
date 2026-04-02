import React, { useState, useEffect } from 'react';
import { patientsAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AdminPatients() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetch = async () => {
    setLoading(true);
    try {
      const r = await patientsAPI.getAll({ search, page, limit: 15 });
      setPatients(r.data.data); setTotal(r.data.pagination.total);
    } catch { toast.error('Failed to load patients'); } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [search, page]);

  return (
    <div className="page-content">
      <div className="card">
        <div className="section-header">
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>All Patients</div>
            <div style={{ fontSize: 13, color: '#64748b' }}>{total} total patients</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input placeholder="Search by name, ID, phone..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} style={{ padding: '8px 8px 8px 32px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, width: 280 }} />
            </div>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Patient</th><th>ID</th><th>Phone</th><th>Blood</th><th>Gender</th><th>DOB</th><th>Emergency</th><th>Actions</th></tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Loading...</td></tr>
              : patients.map(p => (
                <tr key={p._id}>
                  <td>
                    <div style={{ fontWeight: 500 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{p.email}</div>
                  </td>
                  <td><span className="badge badge-blue">{p.patientId}</span></td>
                  <td>{p.phone || '—'}</td>
                  <td><span className="badge badge-red">{p.bloodGroup || '—'}</span></td>
                  <td>{p.gender || '—'}</td>
                  <td>{p.dateOfBirth ? new Date(p.dateOfBirth).toLocaleDateString() : '—'}</td>
                  <td>{p.emergencyContact || '—'}</td>
                  <td><button className="btn btn-sm btn-secondary" onClick={() => setSelected(p)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <button className="page-btn" disabled={page === 1} onClick={() => setPage(p => p - 1)}>←</button>
          <span style={{ fontSize: 13, color: '#64748b' }}>Page {page} of {Math.ceil(total / 15)}</span>
          <button className="page-btn" disabled={page >= Math.ceil(total / 15)} onClick={() => setPage(p => p + 1)}>→</button>
        </div>
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">👤 {selected.name}</div>
              <button onClick={() => setSelected(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <div className="info-grid">
              {[['Patient ID', selected.patientId], ['Email', selected.email], ['Phone', selected.phone], ['Gender', selected.gender], ['Blood Group', selected.bloodGroup], ['Date of Birth', selected.dateOfBirth ? new Date(selected.dateOfBirth).toLocaleDateString() : '—'], ['Address', selected.address], ['Emergency Contact', selected.emergencyContact]].map(([l, v]) => (
                <div key={l} className="info-item"><label>{l}</label><span>{v || '—'}</span></div>
              ))}
            </div>
            {selected.medicalHistory?.length > 0 && (
              <div style={{ marginTop: 16 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Medical History</label>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selected.medicalHistory.map(m => <span key={m} className="badge badge-yellow">{m}</span>)}
                </div>
              </div>
            )}
            {selected.allergies?.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Allergies</label>
                <div style={{ marginTop: 6, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {selected.allergies.map(a => <span key={a} className="badge badge-red">{a}</span>)}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
