const Appointment = require('../models/Appointment');

// @desc    Create appointment
// @route   POST /api/appointments
// @access  Private (receptionist, doctor, admin)
const createAppointment = async (req, res) => {
    try {
        const { patientId, doctorId, date } = req.body;
        const appointment = await Appointment.create({ patientId, doctorId, date });
        const populated = await appointment.populate([
            { path: 'patientId', select: 'name age gender' },
            { path: 'doctorId', select: 'name email' }
        ]);
        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all appointments (admin) or by doctor
// @route   GET /api/appointments
// @access  Private
const getAppointments = async (req, res) => {
    try {
        let filter = {};
        if (req.user.role === 'doctor') {
            filter.doctorId = req.user._id;
        } else if (req.user.role === 'patient') {
            const Patient = require('../models/Patient');
            const patient = await Patient.findOne({ name: req.user.name });
            if (patient) filter.patientId = patient._id;
            else filter.patientId = '000000000000000000000000'; // No patient found
        }

        const appointments = await Appointment.find(filter)
            .populate('patientId', 'name age gender contact')
            .populate('doctorId', 'name email')
            .sort({ date: -1 });

        res.json(appointments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id
// @access  Private
const updateAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndUpdate(req.params.id, req.body, { new: true })
            .populate('patientId', 'name age gender')
            .populate('doctorId', 'name email');
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
        res.json(appointment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete appointment
// @route   DELETE /api/appointments/:id
// @access  Private (admin)
const deleteAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndDelete(req.params.id);
        if (!appointment) return res.status(404).json({ message: 'Appointment not found' });
        res.json({ message: 'Appointment deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createAppointment, getAppointments, updateAppointment, deleteAppointment };
