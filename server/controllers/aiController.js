const DiagnosisLog = require('../models/DiagnosisLog');
const Patient = require('../models/Patient');
const { analyzeSymptoms, explainPrescription } = require('../services/aiService');

// Subscription guard
const checkProAccess = (req, res) => {
    if (req.user.subscriptionPlan !== 'pro') {
        res.status(403).json({ message: 'AI features require a Pro subscription. Please upgrade.' });
        return false;
    }
    return true;
};

// @desc    Analyze symptoms
// @route   POST /api/ai/diagnose
// @access  Private (doctor - pro)
const diagnoseSymptoms = async (req, res) => {
    if (!checkProAccess(req, res)) return;

    try {
        const { patientId, symptoms } = req.body;

        const patient = await Patient.findById(patientId);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        const aiResponse = await analyzeSymptoms(symptoms, patient.age, patient.gender);

        const log = await DiagnosisLog.create({
            doctorId: req.user._id,
            patientId,
            symptoms,
            aiResponse,
            riskLevel: aiResponse.riskLevel || 'Low'
        });

        const populated = await log.populate([
            { path: 'patientId', select: 'name age gender' },
            { path: 'doctorId', select: 'name' }
        ]);

        res.json({ diagnosis: aiResponse, log: populated });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Explain prescription in simple terms
// @route   POST /api/ai/explain-prescription
// @access  Private (doctor - pro)
const explainPrescriptionAI = async (req, res) => {
    if (!checkProAccess(req, res)) return;

    try {
        const { medicines, instructions } = req.body;
        const result = await explainPrescription(medicines, instructions);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get diagnosis history
// @route   GET /api/ai/logs
// @access  Private (doctor, admin)
const getDiagnosisLogs = async (req, res) => {
    try {
        let filter = {};
        if (req.user.role === 'doctor') filter.doctorId = req.user._id;

        const logs = await DiagnosisLog.find(filter)
            .populate('patientId', 'name age gender')
            .populate('doctorId', 'name')
            .sort({ createdAt: -1 });

        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { diagnoseSymptoms, explainPrescriptionAI, getDiagnosisLogs };
