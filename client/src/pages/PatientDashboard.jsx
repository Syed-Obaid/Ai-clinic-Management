import { useEffect, useState } from 'react';
import { appointmentsAPI, prescriptionsAPI } from '../services/api';
import { toast } from 'react-toastify';

const PatientDashboard = () => {
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [aRes, pRes] = await Promise.all([
                    appointmentsAPI.getAll(),
                    prescriptionsAPI.getAll()
                ]);
                setAppointments(aRes.data);
                setPrescriptions(pRes.data);
            } catch { toast.error('Failed to load your data'); }
            finally { setLoading(false); }
        };
        fetchData();
    }, []);

    const handleDownloadPDF = async (id) => {
        try {
            const res = await prescriptionsAPI.downloadPDF(id);
            const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = `prescription_${id}.pdf`;
            link.click();
            window.URL.revokeObjectURL(url);
            toast.success('PDF downloaded!');
        } catch { toast.error('Failed to download PDF'); }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-600 border-t-transparent"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">My Health Portal</h1>
                <p className="text-gray-500 text-sm mt-1">View your appointments and prescriptions</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-50 rounded-xl text-2xl flex items-center justify-center">📅</div>
                    <div><p className="text-3xl font-bold">{appointments.length}</p><p className="text-sm text-gray-500">Appointments</p></div>
                </div>
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-50 rounded-xl text-2xl flex items-center justify-center">💊</div>
                    <div><p className="text-3xl font-bold">{prescriptions.length}</p><p className="text-sm text-gray-500">Prescriptions</p></div>
                </div>
            </div>

            {/* Appointments */}
            <div className="card">
                <h3 className="font-semibold text-gray-700 mb-4">My Appointments</h3>
                {appointments.length === 0 ? (
                    <p className="text-center text-gray-400 text-sm py-8">No appointments found</p>
                ) : (
                    <div className="space-y-3">
                        {appointments.map(a => (
                            <div key={a._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <div>
                                    <p className="font-medium text-gray-800">Dr. {a.doctorId?.name}</p>
                                    <p className="text-sm text-gray-500">{new Date(a.date).toLocaleString()}</p>
                                </div>
                                <span className={`badge-${a.status}`}>{a.status}</span>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Prescriptions */}
            <div className="card">
                <h3 className="font-semibold text-gray-700 mb-4">My Prescriptions</h3>
                {prescriptions.length === 0 ? (
                    <p className="text-center text-gray-400 text-sm py-8">No prescriptions issued yet</p>
                ) : (
                    <div className="space-y-3">
                        {prescriptions.map(p => (
                            <div key={p._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                                <div>
                                    <p className="font-medium text-gray-800">Prescription by Dr. {p.doctorId?.name}</p>
                                    <p className="text-sm text-gray-500">{new Date(p.createdAt).toLocaleDateString()} • {p.medicines?.length} medicines</p>
                                </div>
                                <button onClick={() => handleDownloadPDF(p._id)} className="btn-primary text-xs py-1.5 px-3">
                                    📥 Download PDF
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PatientDashboard;
