const express = require('express');
const router = express.Router();
const {
  getGarments,
  getGarmentById,
  scanGarment,
  updateGarmentStage,
  performQualityCheck,
  flagGarment,
} = require('../controllers/garmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/', getGarments);
router.post('/scan', authorize('admin', 'receptionist', 'staff'), scanGarment);
router.get('/:id', getGarmentById);
router.put('/:id/stage', authorize('admin', 'staff'), updateGarmentStage);
router.put('/:id/quality-check', authorize('admin', 'staff'), performQualityCheck);
router.put('/:id/flag', authorize('admin', 'staff'), flagGarment);

module.exports = router;
