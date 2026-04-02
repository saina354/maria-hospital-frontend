import axios from 'axios';

const api = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('mh_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('mh_token');
    localStorage.removeItem('mh_user');
    window.location.href = '/';
  }
  return Promise.reject(err);
});

export const authAPI = {
  login: (d) => api.post('/api/auth/login', d),
  register: (d) => api.post('/api/auth/register', d),
  getMe: () => api.get('/api/auth/me'),
  updateProfile: (d) => api.put('/api/auth/profile', d),
  changePassword: (d) => api.put('/api/auth/change-password', d),
};
export const dashboardAPI = { getStats: () => api.get('/api/dashboard/stats') };
export const patientsAPI = {
  getAll: (p) => api.get('/api/patients', { params: p }),
  getById: (id) => api.get('/api/patients/' + id),
  update: (id, d) => api.put('/api/patients/' + id, d),
  getMyProfile: () => api.get('/api/patients/my-profile'),
};
export const doctorsAPI = {
  getAll: (p) => api.get('/api/doctors', { params: p }),
  getById: (id) => api.get('/api/doctors/' + id),
  create: (d) => api.post('/api/doctors', d),
  update: (id, d) => api.put('/api/doctors/' + id, d),
  delete: (id) => api.delete('/api/doctors/' + id),
  getMyPatients: () => api.get('/api/doctors/my-patients'),
  getMySchedule: () => api.get('/api/doctors/my-schedule'),
};
export const appointmentsAPI = {
  getAll: (p) => api.get('/api/appointments', { params: p }),
  getToday: () => api.get('/api/appointments/today'),
  create: (d) => api.post('/api/appointments', d),
  updateStatus: (id, d) => api.patch('/api/appointments/' + id + '/status', d),
  cancel: (id) => api.patch('/api/appointments/' + id + '/cancel'),
};
export const staffAPI = {
  getAll: () => api.get('/api/staff'),
  create: (d) => api.post('/api/staff', d),
  update: (id, d) => api.put('/api/staff/' + id, d),
  delete: (id) => api.delete('/api/staff/' + id),
};
export const wardsAPI = {
  getAll: () => api.get('/api/wards'),
  create: (d) => api.post('/api/wards', d),
  updateBed: (wId, bNum, d) => api.patch('/api/wards/' + wId + '/bed/' + bNum, d),
};
export const billingAPI = {
  getAll: (p) => api.get('/api/billing', { params: p }),
  getMyBills: () => api.get('/api/billing/my-bills'),
  create: (d) => api.post('/api/billing', d),
  updatePayment: (id, d) => api.patch('/api/billing/' + id + '/payment', d),
};
export const prescriptionsAPI = {
  getAll: () => api.get('/api/prescriptions'),
  create: (d) => api.post('/api/prescriptions', d),
  update: (id, d) => api.put('/api/prescriptions/' + id, d),
};

export default api;
