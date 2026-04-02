import React, { useState, useEffect } from 'react';
import { billingAPI, patientsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const PAY_COLORS = { Pending: 'badge-yellow', Partial: 'badge-orange', Paid: 'badge-green', Overdue: 'badge-red' };

export default function AdminBilling() {
  const [bills, setBills] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState('');
  const [modal, setModal] = useState(false);
  const [patients, setPatients] = useState([]);
  const [form, setForm] = useState({ patient: '', patientName: '', consultationFee: '', medicationFee: '', labFee: '', roomFee: '', otherFee: '', totalAmount: '', discount: '0', notes: '', paymentMethod: 'Cash' });
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const fetch = async () => {
    try { const r = await billingAPI.getAll({ status, limit: 50 }); setBills(r.data.data); setTotal(r.data.pagination.total); }
    catch { toast.error('Failed'); }
  };
  useEffect(() => { fetch(); }, [status]);

  const calcTotal = (frm) => {
    const t = ['consultationFee','medicationFee','labFee','roomFee','otherFee'].reduce((s, k) => s + (Number(frm[k]) || 0), 0);
    return t;
  };

  const openModal = async () => {
    const r = await patientsAPI.getAll({ limit: 100 }); setPatients(r.data.data);
    setForm({ patient: '', patientName: '', consultationFee: '', medicationFee: '', labFee: '', roomFee: '', otherFee: '', totalAmount: '', discount: '0', notes: '', paymentMethod: 'Cash' });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const totalAmount = calcTotal(form);
    try {
      const pt = patients.find(p => p._id === form.patient);
      await billingAPI.create({ ...form, totalAmount, finalAmount: totalAmount - Number(form.discount || 0), patientName: pt?.name });
      toast.success('Bill generated'); setModal(false); fetch();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handlePayment = async (id, paymentStatus) => {
    try { await billingAPI.updatePayment(id, { paymentStatus, paymentMethod: 'Cash' }); toast.success('Payment updated'); fetch(); }
    catch { toast.error('Failed'); }
  };

  const totalRevenue = bills.filter(b => b.paymentStatus === 'Paid').reduce((s, b) => s + (b.finalAmount || 0), 0);

  return (
    <div className="page-content">
      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 20 }}>
        {[['Total Bills', total, '📄', '#dbeafe'], ['Paid', bills.filter(b => b.paymentStatus === 'Paid').length, '✅', '#dcfce7'], ['Pending', bills.filter(b => b.paymentStatus === 'Pending').length, '⏳', '#fef9c3'], ['Revenue', `₹${totalRevenue.toLocaleString()}`, '💰', '#fce7f3']].map(([l, v, icon, bg]) => (
          <div key={l} className="stat-card">
            <div className="stat-icon" style={{ background: bg }}><span style={{ fontSize: 18 }}>{icon}</span></div>
            <div className="stat-value">{v}</div>
            <div className="stat-label">{l}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="section-header">
          <strong>Billing Records</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={status} onChange={e => setStatus(e.target.value)} style={{ padding: '7px 10px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 13 }}>
              <option value="">All Status</option>
              {['Pending','Partial','Paid','Overdue'].map(s => <option key={s}>{s}</option>)}
            </select>
            <button className="btn btn-primary" onClick={openModal}>+ Generate Bill</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Bill ID</th><th>Patient</th><th>Total</th><th>Discount</th><th>Final</th><th>Method</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              {bills.map(b => (
                <tr key={b._id}>
                  <td><span className="badge badge-gray">{b.billId}</span></td>
                  <td>
                    <div style={{ fontWeight: 500 }}>{b.patient?.name || b.patientName}</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>{b.patient?.patientId}</div>
                  </td>
                  <td>₹{b.totalAmount?.toLocaleString()}</td>
                  <td>{b.discount ? `₹${b.discount}` : '—'}</td>
                  <td style={{ fontWeight: 600 }}>₹{b.finalAmount?.toLocaleString()}</td>
                  <td>{b.paymentMethod}</td>
                  <td><span className={`badge ${PAY_COLORS[b.paymentStatus]}`}>{b.paymentStatus}</span></td>
                  <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                  <td>
                    {b.paymentStatus !== 'Paid' && (
                      <button className="btn btn-sm btn-success" onClick={() => handlePayment(b._id, 'Paid')}>Mark Paid</button>
                    )}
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
              <div className="modal-title">💰 Generate Bill</div>
              <button onClick={() => setModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20 }}>✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Patient *</label>
                <select value={form.patient} onChange={e => f('patient', e.target.value)} required>
                  <option value="">Select Patient</option>
                  {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.patientId})</option>)}
                </select>
              </div>
              <div className="form-grid">
                {[['consultationFee','Consultation Fee'],['medicationFee','Medication Fee'],['labFee','Lab/Test Fee'],['roomFee','Room/Ward Fee'],['otherFee','Other Charges']].map(([k, l]) => (
                  <div key={k} className="form-group">
                    <label>{l} (₹)</label>
                    <input type="number" value={form[k]} onChange={e => f(k, e.target.value)} placeholder="0" min={0} />
                  </div>
                ))}
                <div className="form-group">
                  <label>Discount (₹)</label>
                  <input type="number" value={form.discount} onChange={e => f('discount', e.target.value)} min={0} />
                </div>
              </div>
              <div style={{ background: '#f8fafc', borderRadius: 8, padding: 12, marginBottom: 16, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 14, color: '#374151' }}>Total Amount</span>
                <span style={{ fontWeight: 700, fontSize: 16, color: '#0ea5e9' }}>₹{(calcTotal(form) - Number(form.discount || 0)).toLocaleString()}</span>
              </div>
              <div className="form-group">
                <label>Payment Method</label>
                <select value={form.paymentMethod} onChange={e => f('paymentMethod', e.target.value)}>
                  {['Cash','Card','Insurance','Online','UPI'].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea value={form.notes} onChange={e => f('notes', e.target.value)} rows={2} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Generate Bill</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
