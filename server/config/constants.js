const ORDER_STATUSES = [
  'Order Placed',
  'Pickup Scheduled',
  'Picked Up',
  'Received at Facility',
  'Sorting',
  'Washing',
  'Drying',
  'Ironing',
  'Quality Check',
  'Ready for Delivery',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
];

const GARMENT_STAGES = [
  'Received',
  'Sorting',
  'Washing',
  'Drying',
  'Ironing',
  'Quality Check',
  'Packaging',
  'Ready'
];

const USER_ROLES = ['admin', 'receptionist', 'staff', 'delivery', 'customer'];

const ORDER_TYPES = [
  'Regular Laundry',
  'Dry Cleaning',
  'Wash and Fold',
  'Ironing Only',
  'Premium Garment Care',
  'Express Service',
  'Bulk Laundry'
];

const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'Razorpay', 'Wallet'];

const PAYMENT_STATUSES = ['Pending', 'Partially Paid', 'Paid', 'Failed', 'Refunded'];

const PICKUP_STATUSES = ['Scheduled', 'Assigned', 'In Transit', 'Completed', 'Failed', 'Cancelled'];

const DELIVERY_STATUSES = ['Pending', 'Assigned', 'Out for Delivery', 'Delivered', 'Failed', 'Partial'];

module.exports = {
  ORDER_STATUSES,
  GARMENT_STAGES,
  USER_ROLES,
  ORDER_TYPES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  PICKUP_STATUSES,
  DELIVERY_STATUSES
};
