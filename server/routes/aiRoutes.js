const express = require('express');
const router = express.Router();
const { diagnoseSymptoms, explainPrescriptionAI, getDiagnosisLogs } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.post('/diagnose', protect, authorize('doctor'), diagnoseSymptoms);
router.post('/explain-prescription', protect, authorize('doctor'), explainPrescriptionAI);
router.get('/logs', protect, authorize('admin', 'doctor'), getDiagnosisLogs);

module.exports = router;
