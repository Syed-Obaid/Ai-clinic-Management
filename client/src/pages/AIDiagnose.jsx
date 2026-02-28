import { useState, useEffect } from 'react';
import { aiAPI, patientsAPI, prescriptionsAPI } from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const AIDiagnose = () => {
    const { user } = useAuth();
    const [patients, setPatients] = useState([]);
    const [form, setForm] = useState({ patientId: '', symptoms: '' });
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        patientsAPI.getAll().then(r => setPatients(r.data)).catch(() => { });
    }, []);

    const isPro = user?.subscriptionPlan === 'pro';

    const handleDiagnose = async (e) => {
        e.preventDefault();
        if (!form.patientId || !form.symptoms) return toast.error('Fill all fields');
        setLoading(true);
        setResult(null);
        try {
            const res = await aiAPI.diagnose(form);
            setResult(res.data);
            toast.success('AI Analysis complete!');
        } catch (err) {
            toast.error(err.response?.data?.message || 'AI analysis failed');
        } finally {
            setLoading(false);
        }
    };

    const RISK_COLORS = {
        Low: 'text-green-700 bg-green-50 border-green-200',
        Moderate: 'text-yellow-700 bg-yellow-50 border-yellow-200',
        High: 'text-orange-700 bg-orange-50 border-orange-200',
        Critical: 'text-red-700 bg-red-50 border-red-200',
    };

    return (
        <div className="space-y-6 max-w-3xl">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">🤖 AI Symptom Checker</h1>
                <p className="text-gray-500 text-sm mt-1">Powered by Gemini AI with automatic fallback</p>
            </div>

            {/* Subscription Gate */}
            {!isPro && (
                <div className="card border-l-4 border-yellow-400 bg-yellow-50">
                    <div className="flex items-start gap-3">
                        <span className="text-2xl">⭐</span>
                        <div>
                            <p className="font-semibold text-yellow-800">Pro Feature</p>
                            <p className="text-sm text-yellow-700 mt-1">AI diagnosis requires a Pro subscription. Upgrade from the top bar to unlock this feature.</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Form */}
            <div className={`card ${!isPro ? 'opacity-60 pointer-events-none' : ''}`}>
                <form onSubmit={handleDiagnose} className="space-y-4">
                    <div>
                        <label className="label">Select Patient</label>
                        <select className="input-field" value={form.patientId} onChange={e => setForm({ ...form, patientId: e.target.value })} disabled={!isPro}>
                            <option value="">-- Choose patient --</option>
                            {patients.map(p => <option key={p._id} value={p._id}>{p.name} ({p.age}y, {p.gender})</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="label">Describe Symptoms</label>
                        <textarea
                            className="input-field min-h-[100px] resize-y"
                            placeholder="e.g. Persistent cough for 3 days, mild fever (37.8°C), fatigue, and slight chest tightness..."
                            value={form.symptoms}
                            onChange={e => setForm({ ...form, symptoms: e.target.value })}
                            disabled={!isPro}
                        />
                    </div>
                    <button type="submit" disabled={loading || !isPro} className="btn-primary flex items-center gap-2">
                        {loading ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>Analyzing...</> : '🔬 Analyze Symptoms'}
                    </button>
                </form>
            </div>

            {/* Result */}
            {result && (
                <div className="card space-y-4 border-t-4 border-teal-500">
                    <h3 className="font-bold text-gray-800 text-lg">AI Analysis Result</h3>

                    {/* Risk Level */}
                    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${RISK_COLORS[result.diagnosis?.riskLevel] || 'bg-gray-50 text-gray-700 border-gray-200'}`}>
                        Risk Level: {result.diagnosis?.riskLevel || 'Unknown'}
                    </div>

                    {/* Conditions */}
                    <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Possible Conditions</h4>
                        <div className="flex flex-wrap gap-2">
                            {result.diagnosis?.possibleConditions?.map((c, i) => (
                                <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm border border-blue-200">{c}</span>
                            ))}
                        </div>
                    </div>

                    {/* Suggested Tests */}
                    <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Suggested Tests</h4>
                        <ul className="list-none space-y-1">
                            {result.diagnosis?.suggestedTests?.map((t, i) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 flex-shrink-0"></span>{t}
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Advice */}
                    {result.diagnosis?.advice && (
                        <div className="p-4 bg-teal-50 rounded-lg border border-teal-200">
                            <p className="text-sm text-teal-800"><strong>Advice:</strong> {result.diagnosis.advice}</p>
                        </div>
                    )}

                    <p className="text-xs text-gray-400 italic">⚠ This is AI-generated information. Always confirm with clinical judgment.</p>
                </div>
            )}
        </div>
    );
};

export default AIDiagnose;
