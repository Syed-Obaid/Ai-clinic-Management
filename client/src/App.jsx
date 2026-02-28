import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DoctorDashboard from './pages/DoctorDashboard';
import ReceptionistDashboard from './pages/ReceptionistDashboard';
import PatientDashboard from './pages/PatientDashboard';
import AIDiagnose from './pages/AIDiagnose';
import Prescriptions from './pages/Prescriptions';
import Patients from './pages/Patients';
import Appointments from './pages/Appointments';
import Users from './pages/Users';

const RootRedirect = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    const redirects = { admin: '/admin', doctor: '/doctor', receptionist: '/receptionist', patient: '/patient' };
    return <Navigate to={redirects[user.role] || '/login'} replace />;
};

const Unauthorized = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
            <div className="text-6xl mb-4">🚫</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h1>
            <p className="text-gray-500 mb-6">You don't have permission to view this page.</p>
            <a href="/" className="btn-primary">← Go Back</a>
        </div>
    </div>
);

function App() {
    return (
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
                <Route path="/" element={<RootRedirect />} />
                <Route path="/login" element={<Login />} />
                <Route path="/unauthorized" element={<Unauthorized />} />

                {/* Admin Routes */}
                <Route path="/admin" element={
                    <ProtectedRoute allowedRoles={['admin']}><DashboardLayout /></ProtectedRoute>
                }>
                    <Route index element={<AdminDashboard />} />
                    <Route path="users" element={<Users />} />
                    <Route path="patients" element={<Patients />} />
                    <Route path="appointments" element={<Appointments />} />
                    <Route path="analytics" element={<AdminDashboard />} />
                </Route>

                {/* Doctor Routes */}
                <Route path="/doctor" element={
                    <ProtectedRoute allowedRoles={['doctor']}><DashboardLayout /></ProtectedRoute>
                }>
                    <Route index element={<DoctorDashboard />} />
                    <Route path="prescriptions" element={<Prescriptions />} />
                    <Route path="ai-diagnose" element={<AIDiagnose />} />
                    <Route path="patients" element={<Patients />} />
                    <Route path="appointments" element={<Appointments />} />
                </Route>

                {/* Receptionist Routes */}
                <Route path="/receptionist" element={
                    <ProtectedRoute allowedRoles={['receptionist']}><DashboardLayout /></ProtectedRoute>
                }>
                    <Route index element={<ReceptionistDashboard />} />
                    <Route path="patients" element={<Patients />} />
                    <Route path="appointments" element={<Appointments />} />
                </Route>

                {/* Patient Routes */}
                <Route path="/patient" element={
                    <ProtectedRoute allowedRoles={['patient']}><DashboardLayout /></ProtectedRoute>
                }>
                    <Route index element={<PatientDashboard />} />
                    <Route path="appointments" element={<PatientDashboard />} />
                    <Route path="prescriptions" element={<Prescriptions />} />
                </Route>

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
