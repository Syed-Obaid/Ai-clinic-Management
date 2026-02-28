const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const DiagnosisLog = require('../models/DiagnosisLog');

// @desc    Admin analytics summary
// @route   GET /api/analytics/admin
// @access  Private (admin)
const getAdminAnalytics = async (req, res) => {
    try {
        const [totalPatients, totalDoctors, totalAppointments, totalPrescriptions, diagnosisLogs] =
            await Promise.all([
                Patient.countDocuments(),
                User.countDocuments({ role: 'doctor' }),
                Appointment.countDocuments(),
                Prescription.countDocuments(),
                DiagnosisLog.find().select('riskLevel createdAt')
            ]);

        // Monthly appointments (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyAppointments = await Appointment.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        // Risk level breakdown
        const riskBreakdown = diagnosisLogs.reduce((acc, log) => {
            acc[log.riskLevel] = (acc[log.riskLevel] || 0) + 1;
            return acc;
        }, {});

        // Simulated revenue (pro plans)
        const proUsers = await User.countDocuments({ subscriptionPlan: 'pro' });
        const simulatedRevenue = proUsers * 49.99;

        res.json({
            overview: { totalPatients, totalDoctors, totalAppointments, totalPrescriptions },
            monthlyAppointments,
            riskBreakdown,
            simulatedRevenue: simulatedRevenue.toFixed(2),
            proUsers
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Doctor analytics
// @route   GET /api/analytics/doctor
// @access  Private (doctor)
const getDoctorAnalytics = async (req, res) => {
    try {
        const doctorId = req.user._id;

        const [totalAppointments, completedAppointments, totalPrescriptions] = await Promise.all([
            Appointment.countDocuments({ doctorId }),
            Appointment.countDocuments({ doctorId, status: 'completed' }),
            Prescription.countDocuments({ doctorId })
        ]);

        // Today's appointments
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date();
        endOfDay.setHours(23, 59, 59, 999);

        const todayAppointments = await Appointment.find({
            doctorId,
            date: { $gte: startOfDay, $lte: endOfDay }
        }).populate('patientId', 'name age gender');

        // Monthly stats (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyStats = await Appointment.aggregate([
            { $match: { doctorId, createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);

        res.json({
            totalAppointments,
            completedAppointments,
            totalPrescriptions,
            todayAppointments,
            monthlyStats
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users (admin)
// @route   GET /api/analytics/users
// @access  Private (admin)
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getAdminAnalytics, getDoctorAnalytics, getUsers };
