import { useEffect, useState } from 'react';
import { patientsAPI } from '../services/api';
import { toast } from 'react-toastify';

const Patients = () => {
    const [patients, setPatients] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editPatient, setEditPatient] = useState(null);
    const [form, setForm] = useState({ name: '', age: '', gender: 'Male', contact: '' });
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const res = await patientsAPI.getAll();
            setPatients(res.data);
        } catch {
            toast.error('Failed to load patients');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenEdit = (patient) => {
        setEditPatient(patient);
        setForm({
            name: patient.name,
            age: patient.age,
            gender: patient.gender,
            contact: patient.contact
        });
        setShowForm(true);
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setEditPatient(null);
        setForm({ name: '', age: '', gender: 'Male', contact: '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editPatient) {
                await patientsAPI.update(editPatient._id, form);
                toast.success('Patient updated!');
            } else {
                await patientsAPI.create(form);
                toast.success('Patient added!');
            }
            handleCloseForm();
            fetchData();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Error saving patient');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
        </div>
    );

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Patients Management</h1>
                    <p className="text-gray-500 text-sm mt-1">{patients.length} patients registered</p>
                </div>
                <button onClick={() => setShowForm(true)} className="btn-primary">+ Add Patient</button>
            </div>

            {/* Patients Table */}
            <div className="card">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="text-gray-400 border-b border-gray-100">
                                <th className="pb-3 pr-4">Name</th>
                                <th className="pb-3 pr-4">Age</th>
                                <th className="pb-3 pr-4">Gender</th>
                                <th className="pb-3 pr-4">Contact</th>
                                <th className="pb-3">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {patients.map(p => (
                                <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                                    <td className="py-3 pr-4 font-medium text-gray-800">{p.name}</td>
                                    <td className="py-3 pr-4 text-gray-500">{p.age}</td>
                                    <td className="py-3 pr-4 text-gray-500">{p.gender}</td>
                                    <td className="py-3 pr-4 text-gray-500">{p.contact}</td>
                                    <td className="py-3">
                                        <button
                                            onClick={() => handleOpenEdit(p)}
                                            className="text-blue-600 hover:text-blue-800 font-medium"
                                        >
                                            Edit
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {patients.length === 0 && (
                        <div className="text-center py-12 text-gray-400">
                            <p className="text-3xl mb-2">🏥</p>
                            <p>No patients found</p>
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
                            {editPatient ? 'Edit Patient' : 'Add New Patient'}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="label">Full Name</label>
                                <input
                                    className="input-field"
                                    placeholder="Patient name"
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">Age</label>
                                    <input
                                        type="number"
                                        className="input-field"
                                        placeholder="Age"
                                        value={form.age}
                                        onChange={e => setForm({ ...form, age: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="label">Gender</label>
                                    <select
                                        className="input-field"
                                        value={form.gender}
                                        onChange={e => setForm({ ...form, gender: e.target.value })}
                                    >
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="label">Contact</label>
                                <input
                                    className="input-field"
                                    placeholder="+92-300-0000000"
                                    value={form.contact}
                                    onChange={e => setForm({ ...form, contact: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="flex gap-3 justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={handleCloseForm}
                                    className="btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button type="submit" className="btn-primary px-8">
                                    {editPatient ? 'Update' : 'Save'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Patients;
