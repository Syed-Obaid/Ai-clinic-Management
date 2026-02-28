const Patient = require('../models/Patient');

// @desc    Create patient
// @route   POST /api/patients
// @access  Private (admin, receptionist, doctor)
const createPatient = async (req, res) => {
    try {
        const { name, age, gender, contact } = req.body;
        const patient = await Patient.create({ name, age, gender, contact, createdBy: req.user._id });
        res.status(201).json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private (admin, receptionist, doctor)
const getPatients = async (req, res) => {
    try {
        const patients = await Patient.find().populate('createdBy', 'name email role');
        res.json(patients);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Private
const getPatient = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id).populate('createdBy', 'name email');
        if (!patient) return res.status(404).json({ message: 'Patient not found' });
        res.json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
// @access  Private (admin, receptionist, doctor)
const updatePatient = async (req, res) => {
    try {
        const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!patient) return res.status(404).json({ message: 'Patient not found' });
        res.json(patient);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Private (admin)
const deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findByIdAndDelete(req.params.id);
        if (!patient) return res.status(404).json({ message: 'Patient not found' });
        res.json({ message: 'Patient deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createPatient, getPatients, getPatient, updatePatient, deletePatient };
