const express = require('express');
const router = express.Router();
const {
  getStaffList,
  createStaff,
  updateStaff,
  getStaffAssignments,
} = require('../controllers/staffController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
  .get(authorize('admin', 'receptionist'), getStaffList)
  .post(authorize('admin'), createStaff);

router.route('/:id')
  .put(authorize('admin'), updateStaff);

router.get('/:id/assignments', getStaffAssignments);

module.exports = router;
