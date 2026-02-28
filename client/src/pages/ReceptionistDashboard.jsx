import { useEffect, useState } from 'react';
import { patientsAPI, appointmentsAPI } from '../services/api';
import { toast } from 'react-toastify';

const ReceptionistDashboard = () => {
    const [patients, setPatients] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [showPatientForm, setShowPatientForm] = useState(false);
    const [showApptForm, setShowApptForm] = useState(false);
    const [doctors, setDoctors] = useState([]);
    const [form, setForm] = useState({ name: '', age: '', gender: 'Male', contact: '' });
    const [apptForm, setApptForm] = useState({ patientId: '', doctorId: '', date: '' });
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [pRes, aRes] = await Promise.all([patientsAPI.getAll(), appointmentsAPI.getAll()]);
            setPatients(pRes.data);
            setAppointments(aRes.data);
        } catch { toast.error('Failed to load data'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const handleAddPatient = async (e) => {
        e.preventDefault();
        try {
            await patientsAPI.create(form);
            toast.success('Patient added!');
            setShowPatientForm(false);
            setForm({ name: '', age: '', gender: 'Male', contact: '' });
            fetchData();
        } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    };

    const handleAddAppt = async (e) => {
        e.preventDefault();
        try {
            await appointmentsAPI.create(apptForm);
            toast.success('Appointment booked!');
            setShowApptForm(false);
            setApptForm({ patientId: '', doctorId: '', date: '' });
            fetchData();
        } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Receptionist Dashboard</h1>
                    <p className="text-gray-500 text-sm mt-1">Manage patients and appointments</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => setShowPatientForm(true)} className="btn-primary text-sm">+ Add Patient</button>
                    <button onClick={() => setShowApptForm(true)} className="btn-secondary text-sm">📅 Book Appointment</button>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 gap-4">
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-50 rounded-xl text-2xl flex items-center justify-center">🏥</div>
                    <div><p className="text-3xl font-bold">{patients.length}</p><p className="text-sm text-gray-500">Total Patients</p></div>
                </div>
                <div className="card flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl text-2xl flex items-center justify-center">📅</div>
                    <div><p className="text-3xl font-bold">{appointments.length}</p><p className="text-sm text-gray-500">Total Appointments</p></div>
                </div>
            </div>

            {/* Add Patient Modal */}
            {showPatientForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-bold mb-4">Add New Patient</h3>
                        <form onSubmit={handleAddPatient} className="space-y-4">
                            <div><label className="label">Full Name</label><input className="input-field" placeholder="Patient name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="label">Age</label><input type="number" className="input-field" placeholder="Age" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} required /></div>
                                <div><label className="label">Gender</label>
                                    <select className="input-field" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                                        <option>Male</option><option>Female</option><option>Other</option>
                                    </select>
                                </div>
                            </div>
                            <div><label className="label">Contact</label><input className="input-field" placeholder="+92-300-0000000" value={form.contact} onChange={e => setForm({ ...form, contact: e.target.value })} required /></div>
                            <div className="flex gap-3 justify-end">
                                <button type="button" onClick={() => setShowPatientForm(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Save Patient</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Book Appointment Modal */}
            {showApptForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-bold mb-4">Book Appointment</h3>
                        <form onSubmit={handleAddAppt} className="space-y-4">
                            <div>
                                <label className="label">Patient</label>
                                <select className="input-field" value={apptForm.patientId} onChange={e => setApptForm({ ...apptForm, patientId: e.target.value })} required>
                                    <option value="">Select Patient</option>
                                    {patients.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="label">Doctor ID</label>
                                <input className="input-field" placeholder="Paste Doctor's User ID" value={apptForm.doctorId} onChange={e => setApptForm({ ...apptForm, doctorId: e.target.value })} required />
                            </div>
                            <div>
                                <label className="label">Date & Time</label>
                                <input type="datetime-local" className="input-field" value={apptForm.date} onChange={e => setApptForm({ ...apptForm, date: e.target.value })} required />
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button type="button" onClick={() => setShowApptForm(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">Book</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Patients Table */}
            <div className="card">
                <h3 className="font-semibold text-gray-700 mb-4">Registered Patients</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead><tr className="text-left text-gray-400 border-b"><th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Age</th><th className="pb-3 pr-4">Gender</th><th className="pb-3">Contact</th></tr></thead>
                        <tbody className="divide-y divide-gray-50">
                            {patients.map(p => (
                                <tr key={p._id} className="hover:bg-gray-50">
                                    <td className="py-3 pr-4 font-medium">{p.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{p.age}</td>
                                    <td className="py-3 pr-4 text-gray-500">{p.gender}</td>
                                    <td className="py-3 text-gray-500">{p.contact}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {patients.length === 0 && <p className="text-center text-gray-400 py-6 text-sm">No patients registered yet</p>}
                </div>
            </div>

            {/* Appointments Table */}
            <div className="card">
                <h3 className="font-semibold text-gray-700 mb-4">Recent Appointments</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead><tr className="text-left text-gray-400 border-b"><th className="pb-3 pr-4">Patient</th><th className="pb-3 pr-4">Doctor</th><th className="pb-3 pr-4">Date</th><th className="pb-3">Status</th></tr></thead>
                        <tbody className="divide-y divide-gray-50">
                            {appointments.slice(0, 8).map(a => (
                                <tr key={a._id} className="hover:bg-gray-50">
                                    <td className="py-3 pr-4 font-medium">{a.patientId?.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{a.doctorId?.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{new Date(a.date).toLocaleDateString()}</td>
                                    <td className="py-3"><span className={`badge-${a.status}`}>{a.status}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {appointments.length === 0 && <p className="text-center text-gray-400 py-6 text-sm">No appointments yet</p>}
                </div>
            </div>
        </div>
    );
};

export default ReceptionistDashboard;
