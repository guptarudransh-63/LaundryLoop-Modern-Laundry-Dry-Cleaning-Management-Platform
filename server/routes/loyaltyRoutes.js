const express = require('express');
const router = express.Router();
const {
  getMyLoyaltyAccount,
  getCoupons,
  validateCoupon,
  createCoupon,
} = require('../controllers/loyaltyController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/my-account', getMyLoyaltyAccount);
router.get('/coupons', getCoupons);
router.post('/validate-coupon', validateCoupon);
router.post('/coupons', authorize('admin'), createCoupon);

module.exports = router;
