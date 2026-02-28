import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const roleLinks = {
    admin: [
        { to: '/admin', label: 'Dashboard', icon: '📊' },
        { to: '/admin/users', label: 'Users', icon: '👥' },
        { to: '/admin/patients', label: 'Patients', icon: '🏥' },
        { to: '/admin/appointments', label: 'Appointments', icon: '📅' },
        { to: '/admin/analytics', label: 'Analytics', icon: '📈' },
    ],
    doctor: [
        { to: '/doctor', label: 'Dashboard', icon: '📊' },
        { to: '/doctor/appointments', label: 'Appointments', icon: '📅' },
        { to: '/doctor/patients', label: 'Patients', icon: '🏥' },
        { to: '/doctor/prescriptions', label: 'Prescriptions', icon: '💊' },
        { to: '/doctor/ai-diagnose', label: 'AI Diagnose', icon: '🤖' },
    ],
    receptionist: [
        { to: '/receptionist', label: 'Dashboard', icon: '📊' },
        { to: '/receptionist/patients', label: 'Patients', icon: '🏥' },
        { to: '/receptionist/appointments', label: 'Appointments', icon: '📅' },
    ],
    patient: [
        { to: '/patient', label: 'Dashboard', icon: '📊' },
        { to: '/patient/appointments', label: 'My Appointments', icon: '📅' },
        { to: '/patient/prescriptions', label: 'Prescriptions', icon: '💊' },
    ],
};

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const links = roleLinks[user?.role] || [];

    const handleLogout = () => {
        logout();
        toast.success('Logged out successfully');
        navigate('/login');
    };

    const roleColors = {
        admin: 'from-blue-900 to-blue-700',
        doctor: 'from-teal-900 to-teal-700',
        receptionist: 'from-purple-900 to-purple-700',
        patient: 'from-green-900 to-green-700',
    };

    return (
        <aside className={`w-64 min-h-screen bg-gradient-to-b ${roleColors[user?.role] || 'from-slate-900 to-slate-700'} flex flex-col`}>
            {/* Brand */}
            <div className="px-6 py-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-white/20 rounded-lg flex items-center justify-center text-lg">🏥</div>
                    <div>
                        <h1 className="text-white font-bold text-lg leading-none">ClinicAI</h1>
                        <p className="text-white/60 text-xs mt-0.5 capitalize">{user?.role} Portal</p>
                    </div>
                </div>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                {links.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end={link.to.split('/').length === 2}
                        className={({ isActive }) =>
                            `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 text-sm font-medium
              ${isActive
                                ? 'bg-white/20 text-white shadow-sm'
                                : 'text-white/70 hover:bg-white/10 hover:text-white'
                            }`
                        }
                    >
                        <span className="text-base">{link.icon}</span>
                        {link.label}
                    </NavLink>
                ))}
            </nav>

            {/* User info + logout */}
            <div className="px-4 py-4 border-t border-white/10">
                {/* Subscription badge */}
                <div className={`mb-3 text-center px-3 py-1.5 rounded-full text-xs font-bold
          ${user?.subscriptionPlan === 'pro'
                        ? 'bg-yellow-400/20 text-yellow-300 border border-yellow-400/30'
                        : 'bg-white/10 text-white/60 border border-white/20'
                    }`}>
                    {user?.subscriptionPlan === 'pro' ? '⭐ Pro Plan' : '🆓 Free Plan'}
                </div>
                <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold text-white">
                        {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-white text-sm font-medium truncate">{user?.name}</p>
                        <p className="text-white/50 text-xs truncate">{user?.email}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-300 hover:bg-red-500/20 rounded-lg transition-all text-sm flex items-center gap-2"
                >
                    🚪 Sign Out
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
