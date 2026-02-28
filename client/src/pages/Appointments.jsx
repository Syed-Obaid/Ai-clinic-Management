import { useEffect, useState } from 'react';
import { appointmentsAPI, patientsAPI, analyticsAPI } from '../services/api';
import { toast } from 'react-toastify';

const Appointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [patients, setPatients] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editAppt, setEditAppt] = useState(null);
    const [form, setForm] = useState({ patientId: '', doctorId: '', date: '', status: 'pending' });
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [aRes, pRes, uRes] = await Promise.all([
                appointmentsAPI.getAll(),
                patientsAPI.getAll(),
                analyticsAPI.getUsers()
            ]);
            setAppointments(aRes.data);
            setPatients(pRes.data);
            setDoctors(uRes.data.filter(u => u.role === 'doctor'));
        } catch {
            toast.error('Failed to load appointments data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenEdit = (appt) => {
        setEditAppt(appt);
        setForm({
            patientId: appt.patientId?._id || '',
            doctorId: appt.doctorId?._id || '',
            date: new Date(appt.date).toISOString().slice(0, 16),
            status: appt.status
        });
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditAppt(null);
        setForm({ patientId: '', doctorId: '', date: '', status: 'pending' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editAppt) {
                await appointmentsAPI.update(editAppt._id, form);
                toast.success('Appointment updated!');
            } else {
                await appointmentsAPI.create(form);
                toast.success('Appointment booked!');
            }
            handleCloseForm();
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving appointment');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Appointments Management</h1>
                    <p className="text-gray-500 text-sm mt-1">{appointments.length} appointments scheduled</p>
                </div>
                <button onClick={() => setShowForm(true)} className="btn-primary text-sm">📅 Book Appointment</button>
            </div>

            {/* Appointments Table */}
            <div className="card">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="text-gray-400 border-b border-gray-100">
                                <th className="pb-3 pr-4">Patient</th>
                                <th className="pb-3 pr-4">Doctor</th>
                                <th className="pb-3 pr-4">Date & Time</th>
                                <th className="pb-3 pr-4">Status</th>
                                <th className="pb-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {appointments.map(a => (
                                <tr key={a._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-3 pr-4 font-medium text-gray-800">{a.patientId?.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">Dr. {a.doctorId?.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{new Date(a.date).toLocaleString()}</td>
                                    <td className="py-3 pr-4">
                                        <span className={`badge-${a.status}`}>{a.status}</span>
                                    </td>
                                    <td className="py-3">
                                        <button
                                            onClick={() => handleOpenEdit(a)}
                                            className="text-purple-600 hover:text-purple-800 font-medium"
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {appointments.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <p className="text-3xl mb-2">📅</p>
                            <p>No appointments scheduled</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                        <button
                            onClick={handleCloseForm}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        >
                            ✕
                        </button>
                        <h3 className="text-lg font-bold mb-4">
                            {editAppt ? 'Edit Appointment' : 'Book New Appointment'}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="label">Patient</label>
                                <select
                                    className="input-field"
                                    value={form.patientId}
                                    onChange={e => setForm({ ...form, patientId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Patient</option>
                                    {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Doctor</label>
                                <select
                                    className="input-field"
                                    value={form.doctorId}
                                    onChange={e => setForm({ ...form, doctorId: e.target.value })}
                                    required
                                >
                                    <option value="">Select Doctor</option>
                                    {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Date & Time</label>
                                <input
                                    type="datetime-local"
                                    className="input-field"
                                    value={form.date}
                                    onChange={e => setForm({ ...form, date: e.target.value })}
                                    required
                                />
                            </div>
                            {editAppt && (
                                <div>
                                    <label className="label">Status</label>
                                    <select
                                        className="input-field"
                                        value={form.status}
                                        onChange={e => setForm({ ...form, status: e.target.value })}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="confirmed">Confirmed</option>
                                        <option value="completed">Completed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>
                            )}
                            <div className="flex gap-3 justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={handleCloseForm}
                                    className="btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary px-8">
                                    {editAppt ? 'Update' : 'Book'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Appointments;
