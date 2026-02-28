const mongoose = require('mongoose');

const diagnosisLogSchema = new mongoose.Schema({
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    symptoms: { type: String, required: true },
    aiResponse: { type: Object, required: true },
    riskLevel: { type: String, enum: ['Low', 'Moderate', 'High', 'Critical'], default: 'Low' },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DiagnosisLog', diagnosisLogSchema);
