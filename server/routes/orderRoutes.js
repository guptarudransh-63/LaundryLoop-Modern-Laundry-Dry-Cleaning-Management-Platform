const express = require('express');
const router = express.Router();
const {
  getOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  assignStaff,
  cancelOrder,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
  .get(getOrders)
  .post(createOrder);

router.route('/:id')
  .get(getOrderById);

router.put('/:id/status', authorize('admin', 'receptionist', 'staff', 'delivery'), updateOrderStatus);
router.put('/:id/assign', authorize('admin', 'receptionist'), assignStaff);
router.put('/:id/cancel', cancelOrder);

module.exports = router;
