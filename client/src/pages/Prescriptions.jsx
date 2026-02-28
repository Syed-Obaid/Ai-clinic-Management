import { useEffect, useState } from 'react';
import { prescriptionsAPI, patientsAPI } from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const Prescriptions = () => {
    const { user } = useAuth();
    const [prescriptions, setPrescriptions] = useState([]);
    const [patients, setPatients] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        patientId: '',
        instructions: '',
        medicines: [{ name: '', dosage: '', frequency: '' }]
    });

    const fetchData = async () => {
        try {
            const [pRes, patRes] = await Promise.all([
                prescriptionsAPI.getAll(),
                user?.role !== 'patient' ? patientsAPI.getAll() : Promise.resolve({ data: [] })
            ]);
            setPrescriptions(pRes.data);
            setPatients(patRes.data);
        } catch { toast.error('Failed to load prescriptions'); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchData(); }, []);

    const addMedicine = () => setForm({ ...form, medicines: [...form.medicines, { name: '', dosage: '', frequency: '' }] });
    const removeMedicine = (i) => setForm({ ...form, medicines: form.medicines.filter((_, idx) => idx !== i) });
    const updateMedicine = (i, field, value) => {
        const meds = [...form.medicines];
        meds[i][field] = value;
        setForm({ ...form, medicines: meds });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.patientId || form.medicines.some(m => !m.name || !m.dosage || !m.frequency)) {
            return toast.error('Please fill all medicine fields');
        }
        try {
            await prescriptionsAPI.create(form);
            toast.success('Prescription created & PDF generated!');
            setShowForm(false);
            setForm({ patientId: '', instructions: '', medicines: [{ name: '', dosage: '', frequency: '' }] });
            fetchData();
        } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    };

    const handleDownload = async (id) => {
        try {
            const res = await prescriptionsAPI.downloadPDF(id);
            const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
            const a = document.createElement('a');
            a.href = url;
            a.download = `prescription_${id}.pdf`;
            a.click();
            window.URL.revokeObjectURL(url);
            toast.success('PDF Downloaded!');
        } catch { toast.error('Download failed'); }
    };

    if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent"></div></div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Prescriptions</h1>
                    <p className="text-gray-500 text-sm mt-1">{prescriptions.length} prescriptions on record</p>
                </div>
                {user?.role === 'doctor' && (
                    <button onClick={() => setShowForm(true)} className="btn-primary">+ New Prescription</button>
                )}
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-xl shadow-2xl my-4">
                        <div className="flex items-center justify-between mb-5">
                            <h3 className="text-lg font-bold">New Prescription</h3>
                            <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="label">Patient</label>
                                <select className="input-field" value={form.patientId} onChange={e => setForm({ ...form, patientId: e.target.value })} required>
                                    <option value="">Select Patient</option>
                                    {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.age}y)</option>)}
                                </select>
                            </div>

                            {/* Medicines */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <label className="label mb-0">Medicines</label>
                                    <button type="button" onClick={addMedicine} className="text-sm text-blue-600 hover:text-blue-800 font-medium">+ Add</button>
                                </div>
                                <div className="space-y-3">
                                    {form.medicines.map((med, i) => (
                                        <div key={i} className="grid grid-cols-3 gap-2 p-3 bg-gray-50 rounded-lg relative">
                                            <input className="input-field text-sm" placeholder="Medicine name" value={med.name} onChange={e => updateMedicine(i, 'name', e.target.value)} required />
                                            <input className="input-field text-sm" placeholder="Dosage (e.g. 500mg)" value={med.dosage} onChange={e => updateMedicine(i, 'dosage', e.target.value)} required />
                                            <div className="flex gap-1">
                                                <input className="input-field text-sm flex-1" placeholder="Frequency" value={med.frequency} onChange={e => updateMedicine(i, 'frequency', e.target.value)} required />
                                                {form.medicines.length > 1 && (
                                                    <button type="button" onClick={() => removeMedicine(i)} className="text-red-400 hover:text-red-600 px-1">✕</button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="label">Doctor's Instructions</label>
                                <textarea className="input-field min-h-[80px]" placeholder="Rest well, drink fluids..." value={form.instructions} onChange={e => setForm({ ...form, instructions: e.target.value })} />
                            </div>
                            <div className="flex gap-3 justify-end">
                                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
                                <button type="submit" className="btn-primary">💊 Create & Generate PDF</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Prescriptions Table */}
            <div className="card">
                {prescriptions.length === 0 ? (
                    <div className="text-center py-16 text-gray-400">
                        <p className="text-4xl mb-3">💊</p>
                        <p className="text-lg font-medium">No prescriptions yet</p>
                        {user?.role === 'doctor' && <p className="text-sm mt-1">Click "New Prescription" to create one</p>}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left text-gray-400 border-b border-gray-100">
                                    <th className="pb-3 pr-4">Patient</th>
                                    <th className="pb-3 pr-4">Doctor</th>
                                    <th className="pb-3 pr-4">Medicines</th>
                                    <th className="pb-3 pr-4">Date</th>
                                    <th className="pb-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {prescriptions.map(p => (
                                    <tr key={p._id} className="hover:bg-gray-50">
                                        <td className="py-3 pr-4 font-medium text-gray-800">{p.patientId?.name}</td>
                                        <td className="py-3 pr-4 text-gray-500">{p.doctorId?.name}</td>
                                        <td className="py-3 pr-4 text-gray-500">{p.medicines?.length} item(s)</td>
                                        <td className="py-3 pr-4 text-gray-500">{new Date(p.createdAt).toLocaleDateString()}</td>
                                        <td className="py-3">
                                            <button onClick={() => handleDownload(p._id)} className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-all">
                                                📥 PDF
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Prescriptions;
