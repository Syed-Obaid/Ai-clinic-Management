const express = require('express');
const router = express.Router();
const { getAdminAnalytics, getDoctorAnalytics, getUsers } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/admin', protect, authorize('admin'), getAdminAnalytics);
router.get('/doctor', protect, authorize('doctor'), getDoctorAnalytics);
router.get('/users', protect, authorize('admin'), getUsers);

module.exports = router;
