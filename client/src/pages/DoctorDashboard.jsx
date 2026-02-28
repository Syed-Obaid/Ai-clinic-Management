import { useEffect, useState } from 'react';
import { analyticsAPI, appointmentsAPI, patientsAPI } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'react-toastify';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const STATUS_BADGE = {
    pending: 'badge-pending',
    confirmed: 'badge-confirmed',
    completed: 'badge-completed',
    cancelled: 'badge-cancelled',
};

const DoctorDashboard = () => {
    const [stats, setStats] = useState(null);
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, patientsRes] = await Promise.all([
                    analyticsAPI.doctorStats(),
                    patientsAPI.getAll()
                ]);
                setStats(statsRes.data);
                setPatients(patientsRes.data);
            } catch (err) {
                toast.error('Failed to load dashboard');
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleStatusUpdate = async (id, status) => {
        try {
            await appointmentsAPI.update(id, { status });
            const statsRes = await analyticsAPI.doctorStats();
            setStats(statsRes.data);
            toast.success('Status updated!');
        } catch {
            toast.error('Failed to update status');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-600 border-t-transparent"></div>
        </div>
    );

    const monthlyData = stats?.monthlyStats?.map(item => ({
        name: MONTHS[(item._id.month - 1)],
        appointments: item.count
    })) || [];

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Doctor Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">Your daily clinical overview</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                {[
                    { label: 'Total Appointments', value: stats?.totalAppointments || 0, icon: '📅', color: 'bg-blue-50' },
                    { label: 'Completed', value: stats?.completedAppointments || 0, icon: '✅', color: 'bg-green-50' },
                    { label: 'Prescriptions', value: stats?.totalPrescriptions || 0, icon: '💊', color: 'bg-purple-50' },
                ].map((s) => (
                    <div key={s.label} className="card flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${s.color}`}>{s.icon}</div>
                        <div>
                            <p className="text-3xl font-bold text-gray-800">{s.value}</p>
                            <p className="text-xs text-gray-500">{s.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Today's Appointments */}
                <div className="card">
                    <h3 className="font-semibold text-gray-700 mb-4">Today's Appointments ({stats?.todayAppointments?.length || 0})</h3>
                    {stats?.todayAppointments?.length === 0 ? (
                        <p className="text-gray-400 text-sm text-center py-8">No appointments today</p>
                    ) : (
                        <div className="space-y-3 max-h-72 overflow-y-auto">
                            {stats?.todayAppointments?.map((appt) => (
                                <div key={appt._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-100">
                                    <div>
                                        <p className="font-medium text-gray-800">{appt.patientId?.name}</p>
                                        <p className="text-xs text-gray-500">{appt.patientId?.age}y • {appt.patientId?.gender}</p>
                                    </div>
                                    <select
                                        value={appt.status}
                                        onChange={(e) => handleStatusUpdate(appt._id, e.target.value)}
                                        className="text-xs border border-gray-200 rounded-md px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                                    >
                                        {['pending', 'confirmed', 'completed', 'cancelled'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Monthly Chart */}
                <div className="card">
                    <h3 className="font-semibold text-gray-700 mb-4">Monthly Appointments</h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={monthlyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 12 }} />
                            <Tooltip />
                            <Bar dataKey="appointments" fill="#0d9488" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Patients List */}
            <div className="card">
                <h3 className="font-semibold text-gray-700 mb-4">Recent Patients ({patients.length})</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-gray-400 border-b border-gray-100">
                                <th className="pb-3 pr-4">Name</th>
                                <th className="pb-3 pr-4">Age</th>
                                <th className="pb-3 pr-4">Gender</th>
                                <th className="pb-3">Contact</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {patients.slice(0, 6).map((p) => (
                                <tr key={p._id} className="hover:bg-gray-50">
                                    <td className="py-3 pr-4 font-medium text-gray-800">{p.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{p.age}</td>
                                    <td className="py-3 pr-4 text-gray-500">{p.gender}</td>
                                    <td className="py-3 text-gray-500">{p.contact}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {patients.length === 0 && <p className="text-gray-400 text-sm text-center py-6">No patients found</p>}
                </div>
            </div>
        </div>
    );
};

export default DoctorDashboard;
