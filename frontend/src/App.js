import React from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminApp from './pages/admin/AdminApp';
import DoctorApp from './pages/doctor/DoctorApp';
import PatientApp from './pages/patient/PatientApp';
import ReceptionistApp from './pages/receptionist/ReceptionistApp';

function AppRouter() {
  const { user, loading } = useAuth();
  const [showRegister, setShowRegister] = React.useState(false);

  if (loading) return (
    <div className="loading-screen">
      <div className="spinner" />
      <p style={{ color: '#64748b', fontSize: 14 }}>Loading Maria Hospital...</p>
    </div>
  );

  if (!user) return showRegister
    ? <Register onLogin={() => setShowRegister(false)} />
    : <Login onRegister={() => setShowRegister(true)} />;

  if (user.role === 'admin') return <AdminApp />;
  if (user.role === 'doctor') return <DoctorApp />;
  if (user.role === 'patient') return <PatientApp />;
  if (user.role === 'receptionist') return <ReceptionistApp />;
  return <div>Unknown role</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{ style: { fontFamily: 'Inter, sans-serif', fontSize: 14 } }} />
      <AppRouter />
    </AuthProvider>
  );
}
