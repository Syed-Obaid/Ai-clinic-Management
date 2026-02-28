import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { toast } from 'react-toastify';

const DashboardLayout = () => {
    const { user, updateUser } = useAuth();

    const handleUpgrade = async () => {
        try {
            const res = await authAPI.upgrade();
            updateUser(res.data.user);
            toast.success('🎉 Upgraded to Pro! AI features now unlocked.');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Upgrade failed');
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50">
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top bar */}
                <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800">ClinicAI</h2>
                        <p className="text-xs text-gray-500 capitalize">{user?.role} Portal</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {user?.subscriptionPlan === 'free' && (
                            <button onClick={handleUpgrade} className="text-xs bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-semibold px-4 py-2 rounded-full hover:shadow-md transition-all">
                                ⭐ Upgrade to Pro
                            </button>
                        )}
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-700 text-sm">
                                {user?.name?.[0]?.toUpperCase()}
                            </div>
                            <span className="hidden sm:block font-medium">{user?.name}</span>
                        </div>
                    </div>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-auto p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
