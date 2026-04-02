import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import AdminDashboard from './AdminDashboard';
import AdminPatients from './AdminPatients';
import AdminDoctors from './AdminDoctors';
import AdminAppointments from './AdminAppointments';
import AdminStaff from './AdminStaff';
import AdminWards from './AdminWards';
import AdminBilling from './AdminBilling';

const navItems = [
  { id: 'dashboard', icon: '📊', label: 'Dashboard' },
  { id: 'patients', icon: '👥', label: 'Patients' },
  { id: 'doctors', icon: '👨‍⚕️', label: 'Doctors' },
  { id: 'appointments', icon: '📅', label: 'Appointments' },
  { id: 'wards', icon: '🛏️', label: 'Wards & Beds' },
  { id: 'billing', icon: '💰', label: 'Billing' },
  { id: 'staff', icon: '👩‍💼', label: 'Staff' },
];

export default function AdminApp() {
  const [page, setPage] = useState('dashboard');
  const pages = {
    dashboard: <AdminDashboard />,
    patients: <AdminPatients />,
    doctors: <AdminDoctors />,
    appointments: <AdminAppointments />,
    wards: <AdminWards />,
    billing: <AdminBilling />,
    staff: <AdminStaff />,
  };
  return (
    <div className="app-layout">
      <Sidebar items={navItems} active={page} onNavigate={setPage} />
      <div className="main-content">
        <div style={{ background: 'white', borderBottom: '1px solid #e2e8f0', padding: '0 24px', height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 16, color: '#0f172a' }}>{navItems.find(n => n.id === page)?.icon} {navItems.find(n => n.id === page)?.label}</div>
          </div>
          <div style={{ fontSize: 13, color: '#64748b' }}>Maria Hospital Admin Portal</div>
        </div>
        <div className="fade-in" key={page}>{pages[page]}</div>
      </div>
    </div>
  );
}
