const express = require('express');
const router = express.Router();
const {
  getDeliveries,
  createDelivery,
  assignDelivery,
  updateDeliveryStatus,
  confirmDeliveryOTP,
} = require('../controllers/deliveryController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
  .get(getDeliveries)
  .post(authorize('admin', 'receptionist'), createDelivery);

router.put('/:id/assign', authorize('admin', 'receptionist'), assignDelivery);
router.put('/:id/status', authorize('admin', 'delivery'), updateDeliveryStatus);
router.post('/:id/confirm-otp', authorize('admin', 'delivery'), confirmDeliveryOTP);

module.exports = router;
