const express = require('express');
const router = express.Router();
const {
  getInvoices,
  getInvoiceById,
  recordPayment,
  createRazorpayOrder,
  verifyRazorpayPayment,
  getDailyCollectionSummary,
} = require('../controllers/billingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/invoices', getInvoices);
router.get('/invoices/:id', getInvoiceById);
router.post('/payments', authorize('admin', 'receptionist', 'delivery'), recordPayment);
router.post('/create-razorpay-order', createRazorpayOrder);
router.post('/verify-razorpay', verifyRazorpayPayment);
router.get('/daily-summary', authorize('admin', 'receptionist'), getDailyCollectionSummary);

module.exports = router;
