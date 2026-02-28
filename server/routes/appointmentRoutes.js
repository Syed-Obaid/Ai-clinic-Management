const express = require('express');
const router = express.Router();
const { createAppointment, getAppointments, updateAppointment, deleteAppointment } = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
    .get(protect, getAppointments)
    .post(protect, authorize('admin', 'doctor', 'receptionist'), createAppointment);

router.route('/:id')
    .put(protect, authorize('admin', 'doctor', 'receptionist'), updateAppointment)
    .delete(protect, authorize('admin'), deleteAppointment);

module.exports = router;
