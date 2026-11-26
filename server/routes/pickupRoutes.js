const express = require('express');
const router = express.Router();
const {
  getAvailableSlots,
  getPickups,
  createPickup,
  assignPickup,
  updatePickupStatus,
} = require('../controllers/pickupController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/slots', getAvailableSlots);
router.route('/')
  .get(getPickups)
  .post(createPickup);

router.put('/:id/assign', authorize('admin', 'receptionist'), assignPickup);
router.put('/:id/status', updatePickupStatus);

module.exports = router;
