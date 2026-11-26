const express = require('express');
const router = express.Router();
const {
  getOverviewStats,
  getChartData,
  exportReportData,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(authorize('admin', 'receptionist'));

router.get('/overview', getOverviewStats);
router.get('/charts', getChartData);
router.get('/export', exportReportData);

module.exports = router;
