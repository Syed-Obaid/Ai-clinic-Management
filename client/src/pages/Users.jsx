import { useEffect, useState } from 'react';
import { analyticsAPI } from '../services/api';
import { toast } from 'react-toastify';

const StatCard = ({ label, value, icon, color }) => (
    <div className="card flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
        <div>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
        </div>
    </div>
);

const Users = () => {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, usersRes] = await Promise.all([
                    analyticsAPI.adminStats(),
                    analyticsAPI.getUsers()
                ]);
                setStats(statsRes.data);
                setUsers(usersRes.data);
            } catch (err) {
                toast.error('Failed to load user data');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">User Management</h1>
                <p className="text-gray-500 text-sm mt-1">Manage system staff and registered patients</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Patients" value={stats?.overview?.totalPatients || 0} icon="🏥" color="bg-blue-50" />
                <StatCard label="Total Doctors" value={stats?.overview?.totalDoctors || 0} icon="👨‍⚕️" color="bg-teal-50" />
                <StatCard label="Total Users" value={users.length} icon="👥" color="bg-purple-50" />
                <StatCard label="Pro Users" value={stats?.proUsers || 0} icon="⭐" color="bg-yellow-50" />
            </div>

            {/* Users Table */}
            <div className="card">
                <h3 className="font-semibold text-gray-700 mb-4">All Registered Users ({users.length})</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-500 border-b border-gray-100">
                                <th className="pb-3 pr-4">Name</th>
                                <th className="pb-3 pr-4">Email</th>
                                <th className="pb-3 pr-4">Role</th>
                                <th className="pb-3 pr-4">Plan</th>
                                <th className="pb-3">Joined</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.map((u) => (
                                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-3 pr-4 font-medium text-gray-800">{u.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{u.email}</td>
                                    <td className="py-3 pr-4">
                                        <span className="capitalize px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                                            {u.role}
                                        </span>
                                    </td>
                                    <td className="py-3 pr-4">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.subscriptionPlan === 'pro' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {u.subscriptionPlan}
                                        </span>
                                    </td>
                                    <td className="py-3 text-gray-400">
                                        {new Date(u.createdAt).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Users;
