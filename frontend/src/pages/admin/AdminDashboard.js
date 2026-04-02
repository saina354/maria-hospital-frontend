import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { dashboardAPI } from '../../services/api';
import toast from 'react-hot-toast';

const COLORS = ['#0ea5e9', '#6366f1', '#22c55e', '#f59e0b', '#ef4444'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardAPI.getStats().then(r => setStats(r.data.data)).catch(() => toast.error('Failed to load stats')).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-content"><div className="spinner" /></div>;
  if (!stats) return null;

  const statCards = [
    { label: 'Total Patients', value: stats.totalPatients, icon: '👥', color: '#dbeafe', iconColor: '#2563eb' },
    { label: 'Total Doctors', value: stats.totalDoctors, icon: '👨‍⚕️', color: '#dcfce7', iconColor: '#16a34a' },
    { label: "Today's Appointments", value: stats.todayAppointments, icon: '📅', color: '#f3e8ff', iconColor: '#9333ea' },
    { label: 'Beds Available', value: `${stats.totalBeds - stats.occupiedBeds}/${stats.totalBeds}`, icon: '🛏️', color: '#fff7ed', iconColor: '#ea580c' },
    { label: 'Pending Appointments', value: stats.pendingAppointments, icon: '⏳', color: '#fef9c3', iconColor: '#ca8a04' },
    { label: 'Total Revenue', value: `₹${(stats.totalRevenue || 0).toLocaleString()}`, icon: '💰', color: '#fce7f3', iconColor: '#be185d' },
    { label: 'Bills Paid', value: stats.paidBills, icon: '✅', color: '#dcfce7', iconColor: '#16a34a' },
    { label: 'Staff Members', value: stats.totalStaff, icon: '👩‍💼', color: '#e0f2fe', iconColor: '#0369a1' },
  ];

  return (
    <div className="page-content">
      <div className="stats-grid">
        {statCards.map(c => (
          <div key={c.label} className="stat-card">
            <div className="stat-icon" style={{ background: c.color }}><span style={{ fontSize: 20 }}>{c.icon}</span></div>
            <div className="stat-value">{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="card">
          <div className="card-title">📈 Monthly Appointments</div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={stats.monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="count" stroke="#0ea5e9" fill="#dbeafe" strokeWidth={2} name="Appointments" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-title">🛏️ Bed Occupancy</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={[{ name: 'Occupied', value: stats.occupiedBeds }, { name: 'Available', value: stats.totalBeds - stats.occupiedBeds }]} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                <Cell fill="#ef4444" /><Cell fill="#22c55e" />
              </Pie>
              <Tooltip /><Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="card-title">🆕 Recent Patients</div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Patient ID</th><th>Phone</th><th>Blood Group</th><th>Registered</th></tr></thead>
            <tbody>
              {stats.recentPatients?.map(p => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 500 }}>{p.name}</td>
                  <td><span className="badge badge-blue">{p.patientId}</span></td>
                  <td>{p.phone || '—'}</td>
                  <td><span className="badge badge-red">{p.bloodGroup || '—'}</span></td>
                  <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
