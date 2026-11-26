const express = require('express');
const router = express.Router();
const {
  getReviews,
  createReview,
  replyReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', getReviews);
router.post('/', protect, createReview);
router.put('/:id/reply', protect, authorize('admin'), replyReview);

module.exports = router;
