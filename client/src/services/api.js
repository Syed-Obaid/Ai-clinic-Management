import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: { 'Content-Type': 'application/json' }
});

// Attach auth token on every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('clinicai_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Handle global errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('clinicai_token');
            localStorage.removeItem('clinicai_user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// ── Auth ─────────────────────────────────────────────────────
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    upgrade: () => api.put('/auth/upgrade'),
};

// ── Patients ─────────────────────────────────────────────────
export const patientsAPI = {
    getAll: () => api.get('/patients'),
    getOne: (id) => api.get(`/patients/${id}`),
    create: (data) => api.post('/patients', data),
    update: (id, data) => api.put(`/patients/${id}`, data),
    delete: (id) => api.delete(`/patients/${id}`),
};

// ── Appointments ──────────────────────────────────────────────
export const appointmentsAPI = {
    getAll: () => api.get('/appointments'),
    create: (data) => api.post('/appointments', data),
    update: (id, data) => api.put(`/appointments/${id}`, data),
    delete: (id) => api.delete(`/appointments/${id}`),
};

// ── Prescriptions ─────────────────────────────────────────────
export const prescriptionsAPI = {
    getAll: () => api.get('/prescriptions'),
    create: (data) => api.post('/prescriptions', data),
    downloadPDF: (id) => api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' }),
};

// ── AI ────────────────────────────────────────────────────────
export const aiAPI = {
    diagnose: (data) => api.post('/ai/diagnose', data),
    explainPrescription: (data) => api.post('/ai/explain-prescription', data),
    getLogs: () => api.get('/ai/logs'),
};

// ── Analytics ─────────────────────────────────────────────────
export const analyticsAPI = {
    adminStats: () => api.get('/analytics/admin'),
    doctorStats: () => api.get('/analytics/doctor'),
    getUsers: () => api.get('/analytics/users'),
};

export default api;
