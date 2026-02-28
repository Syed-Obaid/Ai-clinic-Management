import { useEffect, useState } from 'react';
import { analyticsAPI, patientsAPI } from '../services/api';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { toast } from 'react-toastify';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const RISK_COLORS = { Low: '#22c55e', Moderate: '#eab308', High: '#f97316', Critical: '#ef4444' };

const StatCard = ({ label, value, icon, color }) => (
    <div className="card flex items-center gap-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
        <div>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
            <p className="text-sm text-gray-500">{label}</p>
        </div>
    </div>
);

const AdminDashboard = () => {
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
                toast.error('Failed to load analytics');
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

    const monthlyData = stats?.monthlyAppointments?.map(item => ({
        name: MONTHS[(item._id.month - 1)],
        appointments: item.count
    })) || [];

    const riskData = Object.entries(stats?.riskBreakdown || {}).map(([name, value]) => ({ name, value }));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">Complete overview of clinic operations</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Total Patients" value={stats?.overview?.totalPatients || 0} icon="🏥" color="bg-blue-50" />
                <StatCard label="Total Doctors" value={stats?.overview?.totalDoctors || 0} icon="👨‍⚕️" color="bg-teal-50" />
                <StatCard label="Appointments" value={stats?.overview?.totalAppointments || 0} icon="📅" color="bg-purple-50" />
                <StatCard label="Revenue (Est.)" value={`$${stats?.simulatedRevenue || '0.00'}`} icon="💰" color="bg-green-50" />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="card lg:col-span-2">
                    <h3 className="font-semibold text-gray-700 mb-4">Monthly Appointments</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={monthlyData}>
                            <defs>
                                <linearGradient id="colorAppt" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Area type="monotone" dataKey="appointments" stroke="#3b82f6" strokeWidth={2} fill="url(#colorAppt)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="card">
                    <h3 className="font-semibold text-gray-700 mb-4">Diagnosis Risk Levels</h3>
                    {riskData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={riskData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                                    {riskData.map((entry, index) => (
                                        <Cell key={index} fill={RISK_COLORS[entry.name] || '#94a3b8'} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend iconType="circle" iconSize={10} />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-44 text-gray-400 text-sm">No diagnosis data yet</div>
                    )}
                </div>
            </div>

            {/* Users Table */}
            <div className="card">
                <h3 className="font-semibold text-gray-700 mb-4">All Staff & Users ({users.length})</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-500 border-b border-gray-100">
                                <th className="pb-3 pr-4">Name</th>
                                <th className="pb-3 pr-4">Email</th>
                                <th className="pb-3 pr-4">Role</th>
                                <th className="pb-3">Plan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {users.slice(0, 8).map((u) => (
                                <tr key={u._id} className="hover:bg-gray-50">
                                    <td className="py-3 pr-4 font-medium text-gray-800">{u.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{u.email}</td>
                                    <td className="py-3 pr-4">
                                        <span className="capitalize px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">{u.role}</span>
                                    </td>
                                    <td className="py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.subscriptionPlan === 'pro' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                                            {u.subscriptionPlan}
                                        </span>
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

export default AdminDashboard;
