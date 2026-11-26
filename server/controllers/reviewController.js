const Review = require('../models/Review');
const Order = require('../models/Order');
const Customer = require('../models/Customer');

// @desc    Get all reviews
// @route   GET /api/reviews
// @access  Public / Private
exports.getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find()
      .populate('customer', 'name customerId')
      .populate('order', 'orderNumber orderType')
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, count: reviews.length, data: reviews });
  } catch (error) {
    next(error);
  }
};

// @desc    Create review for completed order
// @route   POST /api/reviews
// @access  Private (Customer)
exports.createReview = async (req, res, next) => {
  try {
    const { orderId, rating, comment, serviceQualityRating, deliveryRating } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.status !== 'Delivered') {
      return res.status(400).json({ success: false, message: 'Reviews can only be submitted for completed delivered orders.' });
    }

    const existing = await Review.findOne({ order: order._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'You have already reviewed this order.' });
    }

    const customer = await Customer.findOne({ user: req.user.id });
    if (!customer) {
      return res.status(400).json({ success: false, message: 'Customer profile required' });
    }

    const review = await Review.create({
      order: order._id,
      customer: customer._id,
      rating: Number(rating) || 5,
      comment: comment || '',
      serviceQualityRating: Number(serviceQualityRating) || 5,
      deliveryRating: Number(deliveryRating) || 5,
    });

    res.status(201).json({ success: true, message: 'Thank you for your review!', data: review });
  } catch (error) {
    next(error);
  }
};

// @desc    Admin reply to review
// @route   PUT /api/reviews/:id/reply
// @access  Private (Admin)
exports.replyReview = async (req, res, next) => {
  try {
    const { adminReply } = req.body;
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { adminReply },
      { new: true }
    );
    res.json({ success: true, message: 'Response saved', data: review });
  } catch (error) {
    next(error);
  }
};
