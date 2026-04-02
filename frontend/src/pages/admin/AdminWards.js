import React, { useState, useEffect } from 'react';
import { wardsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const BED_COLORS = { Available: 'bed-available', Occupied: 'bed-occupied', Reserved: 'bed-reserved', Maintenance: 'bed-maintenance' };

export default function AdminWards() {
  const [wards, setWards] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ wardName: '', wardNumber: '', type: '', floor: '', totalBeds: '' });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const fetch = async () => {
    try { const r = await wardsAPI.getAll(); setWards(r.data.data); } catch { toast.error('Failed to load wards'); }
  };
  useEffect(() => { fetch(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try { await wardsAPI.create({ ...form, totalBeds: Number(form.totalBeds) }); toast.success('Ward created'); setModal(false); fetch(); }
    catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const totalBeds = wards.reduce((s, w) => s + w.totalBeds, 0);
  const availBeds = wards.reduce((s, w) => s + (w.availableBeds || 0), 0);

  return (
    <div className="page-content">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
        {[['Total Wards', wards.length, '🏥', '#dbeafe'], ['Total Beds', totalBeds, '🛏️', '#f3e8ff'], ['Available', availBeds, '✅', '#dcfce7'], ['Occupied', totalBeds - availBeds, '🔴', '#fee2e2']].map(([l, v, icon, bg]) => (
          <div key={l} className="stat-card">
            <div className="stat-icon" style={{ background: bg }}><span style={{ fontSize: 18 }}>{icon}</span></div>
            <div className="stat-value">{v}</div>
            <div className="stat-label">{l}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button className="btn btn-primary" onClick={() => { setForm({ wardName: '', wardNumber: '', type: '', floor: '', totalBeds: '' }); setModal(true); }}>+ Add Ward</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
        {wards.map(w => (
          <div key={w._id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{w.wardName}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{w.wardNumber} • {w.floor} • {w.type}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: 18, color: '#0ea5e9' }}>{w.availableBeds}/{w.totalBeds}</div>
                <div style={{ fontSize: 11, color: '#64748b' }}>Available beds</div>
              </div>
            </div>
            <div style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 12, color: '#64748b' }}>Occupancy</span>
                <span style={{ fontSize: 12, fontWeight: 600 }}>{Math.round(((w.totalBeds - w.availableBeds) / w.totalBeds) * 100)}%</span>
              </div>
              <div style={{ height: 6, background: '#f1f5f9', borderRadius: 3 }}>
                <div style={{ height: '100%', background: '#0ea5e9', borderRadius: 3, width: `${((w.totalBeds - w.availableBeds) / w.totalBeds) * 100}%` }} />
              </div>
            </div>
            <div className="beds-grid">
              {w.beds?.slice(0, 20).map(b => (
                <div key={b.bedNumber} className={`bed-item ${BED_COLORS[b.status]}`} title={`${b.bedNumber} — ${b.status}`}>
                  <div style={{ fontSize: 14, marginBottom: 2 }}>🛏️</div>
                  <div>{b.bedNumber?.split('-').pop()}</div>
                </div>
              ))}
              {w.beds?.length > 20 && <div className="bed-item bed-available" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+{w.beds.length - 20}</div>}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, fontSize: 11 }}>
              {Object.entries(BED_COLORS).map(([s, cls]) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 3, color: '#64748b' }}>
                  <div className={`bed-item ${cls}`} style={{ width: 12, height: 12, padding: 0, borderRadius: 3, display: 'inline-block' }} />
                  {s}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">🏥 Add New Ward</div>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group"><label>Ward Name *</label><input value={form.wardName} onChange={e => f('wardName', e.target.value)} placeholder="General Ward A" required /></div>
                <div className="form-group"><label>Ward Number *</label><input value={form.wardNumber} onChange={e => f('wardNumber', e.target.value)} placeholder="GWA" required /></div>
                <div className="form-group">
                  <label>Ward Type *</label>
                  <select value={form.type} onChange={e => f('type', e.target.value)} required>
                    <option value="">Select</option>
                    {['General','ICU','Emergency','Pediatric','Maternity','Surgery','Private'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Floor</label><input value={form.floor} onChange={e => f('floor', e.target.value)} placeholder="1st Floor" /></div>
                <div className="form-group"><label>Total Beds *</label><input type="number" value={form.totalBeds} onChange={e => f('totalBeds', e.target.value)} required min={1} /></div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Ward</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
