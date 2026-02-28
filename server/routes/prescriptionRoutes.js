const express = require('express');
const router = express.Router();
const { createPrescription, getPrescriptions, downloadPrescriptionPDF } = require('../controllers/prescriptionController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .get(protect, getPrescriptions)
    .post(protect, authorize('doctor'), createPrescription);

router.get('/:id/pdf', protect, downloadPrescriptionPDF);

module.exports = router;
