const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { generatePrescriptionPDF } = require('../utils/pdfGenerator');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// @desc    Create prescription + generate PDF
// @route   POST /api/prescriptions
// @access  Private (doctor)
const createPrescription = async (req, res) => {
    try {
        const { patientId, medicines, instructions } = req.body;

        const patient = await Patient.findById(patientId);
        const doctor = await User.findById(req.user._id).select('-password');
        if (!patient) return res.status(404).json({ message: 'Patient not found' });

        let pdfUrl = '';

        try {
            const pdfBuffer = await generatePrescriptionPDF({
                doctor,
                patient,
                medicines,
                instructions,
                date: new Date()
            });

            // Upload to Cloudinary if configured
            if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_CLOUD_NAME !== 'your_cloud_name') {
                const uploadResult = await new Promise((resolve, reject) => {
                    cloudinary.uploader.upload_stream(
                        { folder: 'clinicai/prescriptions', resource_type: 'raw', format: 'pdf' },
                        (error, result) => (error ? reject(error) : resolve(result))
                    ).end(pdfBuffer);
                });
                pdfUrl = uploadResult.secure_url;
            } else {
                pdfUrl = 'local_pdf_generated';
            }
        } catch (pdfErr) {
            console.error('PDF/Cloudinary Error:', pdfErr.message);
            pdfUrl = '';
        }

        const prescription = await Prescription.create({
            patientId,
            doctorId: req.user._id,
            medicines,
            instructions,
            pdfUrl
        });

        const populated = await prescription.populate([
            { path: 'patientId', select: 'name age gender' },
            { path: 'doctorId', select: 'name email' }
        ]);

        res.status(201).json(populated);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get prescriptions
// @route   GET /api/prescriptions
// @access  Private
const getPrescriptions = async (req, res) => {
    try {
        let filter = {};
        if (req.user.role === 'doctor') {
            filter.doctorId = req.user._id;
        } else if (req.user.role === 'patient') {
            const patient = await Patient.findOne({ name: req.user.name });
            if (patient) filter.patientId = patient._id;
            else filter.patientId = '000000000000000000000000'; // No patient found for this user
        }

        const prescriptions = await Prescription.find(filter)
            .populate('patientId', 'name age gender')
            .populate('doctorId', 'name email')
            .sort({ createdAt: -1 });

        res.json(prescriptions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Download prescription PDF stream
// @route   GET /api/prescriptions/:id/pdf
// @access  Private
const downloadPrescriptionPDF = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate('patientId')
            .populate('doctorId', 'name email');

        if (!prescription) return res.status(404).json({ message: 'Prescription not found' });

        const pdfBuffer = await generatePrescriptionPDF({
            doctor: prescription.doctorId,
            patient: prescription.patientId,
            medicines: prescription.medicines,
            instructions: prescription.instructions,
            date: prescription.createdAt
        });

        res.set({
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename=prescription_${prescription._id}.pdf`,
            'Content-Length': pdfBuffer.length
        });

        res.send(pdfBuffer);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createPrescription, getPrescriptions, downloadPrescriptionPDF };
