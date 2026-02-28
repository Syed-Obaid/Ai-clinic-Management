import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const ROLE_REDIRECTS = {
    admin: '/admin',
    doctor: '/doctor',
    receptionist: '/receptionist',
    patient: '/patient',
};

// Demo credentials helper
const DEMO_CREDS = [
    { role: 'Admin', email: 'admin@clinicai.com', password: 'Admin@1234' },
    { role: 'Doctor', email: 'doctor@clinicai.com', password: 'Doctor@1234' },
    { role: 'Receptionist', email: 'recep@clinicai.com', password: 'Recep@1234' },
    { role: 'Patient', email: 'patient@clinicai.com', password: 'Patient@1234' },
];

const Login = () => {
    const [isRegister, setIsRegister] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '', role: 'patient' });
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.email || !form.password) return toast.error('Please fill all required fields');
        setLoading(true);
        try {
            let res;
            if (isRegister) {
                if (!form.name) return toast.error('Name is required');
                res = await authAPI.register(form);
            } else {
                res = await authAPI.login({ email: form.email, password: form.password });
            }
            const { token, ...userData } = res.data;
            login(userData, token);
            toast.success(`Welcome, ${userData.name}! 👋`);
            navigate(ROLE_REDIRECTS[userData.role] || '/patient');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Something went wrong');
        } finally {
            setLoading(false);
        }
    };

    const fillDemo = (cred) => setForm({ ...form, email: cred.email, password: cred.password });

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-teal-700 flex items-center justify-center p-4">
            {/* Decorative blobs */}
            <div className="absolute top-0 left-0 w-72 h-72 bg-teal-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
            <div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

            <div className="w-full max-w-md relative">
                {/* Logo */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur rounded-2xl mb-4 text-3xl">🏥</div>
                    <h1 className="text-3xl font-bold text-white">ClinicAI</h1>
                    <p className="text-blue-200 mt-1">AI-Powered Clinic Management</p>
                </div>

                {/* Card */}
                <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl">
                    <div className="flex rounded-lg overflow-hidden mb-6 border border-white/20">
                        <button onClick={() => setIsRegister(false)} className={`flex-1 py-2 text-sm font-medium transition-all ${!isRegister ? 'bg-white text-blue-800' : 'text-white hover:bg-white/10'}`}>Sign In</button>
                        <button onClick={() => setIsRegister(true)} className={`flex-1 py-2 text-sm font-medium transition-all ${isRegister ? 'bg-white text-blue-800' : 'text-white hover:bg-white/10'}`}>Register</button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {isRegister && (
                            <div>
                                <label className="label text-white/80">Full Name</label>
                                <input name="name" value={form.name} onChange={handleChange} placeholder="Dr. Ali Hassan" className="input-field" />
                            </div>
                        )}
                        <div>
                            <label className="label text-white/80">Email Address</label>
                            <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="email@example.com" className="input-field" autoComplete="email" />
                        </div>
                        <div>
                            <label className="label text-white/80">Password</label>
                            <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" className="input-field" autoComplete="current-password" />
                        </div>
                        {isRegister && (
                            <div>
                                <label className="label text-white/80">Role</label>
                                <select name="role" value={form.role} onChange={handleChange} className="input-field">
                                    <option value="patient">Patient</option>
                                    <option value="doctor">Doctor</option>
                                    <option value="receptionist">Receptionist</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                        )}
                        <button type="submit" disabled={loading} className="w-full py-3 bg-white text-blue-800 font-bold rounded-lg hover:bg-blue-50 transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed mt-2">
                            {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-blue-800 border-t-transparent rounded-full animate-spin"></span>Processing...</span> : (isRegister ? 'Create Account' : 'Sign In')}
                        </button>
                    </form>

                    {/* Demo Credentials */}
                    {!isRegister && (
                        <div className="mt-6 pt-4 border-t border-white/20">
                            <p className="text-white/60 text-xs text-center mb-3">Quick demo login:</p>
                            <div className="grid grid-cols-2 gap-2">
                                {DEMO_CREDS.map((c) => (
                                    <button key={c.role} onClick={() => fillDemo(c)} className="text-xs py-1.5 px-2 rounded-md bg-white/10 hover:bg-white/20 text-white border border-white/20 transition-all">
                                        {c.role}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
