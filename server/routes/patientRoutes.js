const express = require('express');
const router = express.Router();
const { createPatient, getPatients, getPatient, updatePatient, deletePatient } = require('../controllers/patientController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .get(protect, authorize('admin', 'doctor', 'receptionist'), getPatients)
    .post(protect, authorize('admin', 'doctor', 'receptionist'), createPatient);

router.route('/:id')
    .get(protect, getPatient)
    .put(protect, authorize('admin', 'doctor', 'receptionist'), updatePatient)
    .delete(protect, authorize('admin'), deletePatient);

module.exports = router;
