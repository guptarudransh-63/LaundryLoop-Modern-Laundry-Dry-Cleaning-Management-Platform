const express = require('express');
const router = express.Router();
const {
  getCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  addAddress,
  deleteAddress,
} = require('../controllers/customerController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.route('/')
  .get(authorize('admin', 'receptionist'), getCustomers)
  .post(authorize('admin', 'receptionist'), createCustomer);

router.route('/:id')
  .get(getCustomerById)
  .put(authorize('admin', 'receptionist', 'customer'), updateCustomer);

router.post('/:id/addresses', authorize('admin', 'receptionist', 'customer'), addAddress);
router.delete('/addresses/:addressId', authorize('admin', 'receptionist', 'customer'), deleteAddress);

module.exports = router;
