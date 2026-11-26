const LoyaltyAccount = require('../models/LoyaltyAccount');
const LoyaltyTransaction = require('../models/LoyaltyTransaction');
const Coupon = require('../models/Coupon');
const Customer = require('../models/Customer');

// @desc    Get customer loyalty account & transaction history
// @route   GET /api/loyalty/my-account
// @access  Private (Customer, Admin)
exports.getMyLoyaltyAccount = async (req, res, next) => {
  try {
    let customerId;
    if (req.user.role === 'customer') {
      const cust = await Customer.findOne({ user: req.user.id });
      if (!cust) return res.status(404).json({ success: false, message: 'Customer profile not found' });
      customerId = cust._id;
    } else if (req.query.customerId) {
      customerId = req.query.customerId;
    } else {
      return res.status(400).json({ success: false, message: 'customerId required' });
    }

    let account = await LoyaltyAccount.findOne({ customer: customerId });
    if (!account) {
      const referralCode = `LOOP${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      account = await LoyaltyAccount.create({
        customer: customerId,
        pointsBalance: 50,
        lifetimePointsEarned: 50,
        tier: 'Bronze',
        referralCode,
      });
    }

    const transactions = await LoyaltyTransaction.find({ customer: customerId }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: account,
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all active coupons
// @route   GET /api/loyalty/coupons
// @access  Private
exports.getCoupons = async (req, res, next) => {
  try {
    const coupons = await Coupon.find({ isActive: true, validUntil: { $gte: new Date() } });
    res.json({ success: true, count: coupons.length, data: coupons });
  } catch (error) {
    next(error);
  }
};

// @desc    Validate coupon code
// @route   POST /api/loyalty/validate-coupon
// @access  Private
exports.validateCoupon = async (req, res, next) => {
  try {
    const { code, orderAmount } = req.body;
    if (!code) return res.status(400).json({ success: false, message: 'Coupon code required' });

    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) {
      return res.status(404).json({ success: false, message: 'Invalid or expired coupon code' });
    }

    if (new Date(coupon.validUntil) < new Date()) {
      return res.status(400).json({ success: false, message: 'This coupon has expired' });
    }

    if (Number(orderAmount) < coupon.minOrderValue) {
      return res.status(400).json({
        success: false,
        message: `Minimum order amount of ₹${coupon.minOrderValue} required for this coupon.`
      });
    }

    let discount = 0;
    if (coupon.discountType === 'percentage') {
      discount = Math.min((Number(orderAmount) * coupon.discountValue) / 100, coupon.maxDiscountAmount);
    } else {
      discount = Math.min(coupon.discountValue, Number(orderAmount));
    }

    res.json({
      success: true,
      message: 'Coupon applied successfully!',
      data: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountAmount: discount,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create promotional coupon
// @route   POST /api/loyalty/coupons
// @access  Private (Admin)
exports.createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ success: true, message: 'Coupon created successfully', data: coupon });
  } catch (error) {
    next(error);
  }
};
