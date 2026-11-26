const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const Staff = require('../models/Staff');
const Customer = require('../models/Customer');
const Notification = require('../models/Notification');

// @desc    Get all deliveries
// @route   GET /api/deliveries
// @access  Private
exports.getDeliveries = async (req, res, next) => {
  try {
    const { status, date, assignedTo } = req.query;
    const query = {};

    if (req.user.role === 'customer') {
      const customer = await Customer.findOne({ user: req.user.id });
      if (!customer) return res.json({ success: true, data: [] });
      query.customer = customer._id;
    } else if (req.user.role === 'delivery') {
      const staff = await Staff.findOne({ user: req.user.id });
      if (staff) query.assignedTo = staff._id;
    }

    if (status && status !== 'all') query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;

    if (date) {
      const d = new Date(date);
      const startOfDay = new Date(d.setHours(0, 0, 0, 0));
      const endOfDay = new Date(d.setHours(23, 59, 59, 999));
      query.scheduledDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const deliveries = await Delivery.find(query)
      .populate('order', 'orderNumber status totalAmount paidAmount paymentStatus items')
      .populate('customer', 'name phone email customerId')
      .populate('assignedTo', 'name phone staffId')
      .sort({ scheduledDate: 1, createdAt: -1 });

    res.json({ success: true, count: deliveries.length, data: deliveries });
  } catch (error) {
    next(error);
  }
};

// @desc    Create delivery task from ready order
// @route   POST /api/deliveries
// @access  Private (Admin, Receptionist)
exports.createDelivery = async (req, res, next) => {
  try {
    const { orderId, scheduledDate, timeSlot, assignedTo, codAmount } = req.body;
    const order = await Order.findById(orderId).populate('customer');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const count = await Delivery.countDocuments();
    const deliveryId = `DLV-${5000 + count + 1}`;

    const delivery = await Delivery.create({
      deliveryId,
      order: order._id,
      customer: order.customer._id,
      address: order.deliveryAddress,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : new Date(),
      timeSlot: timeSlot || '02:00 PM - 04:00 PM',
      assignedTo: assignedTo || null,
      status: assignedTo ? 'Assigned' : 'Pending',
      codAmount: codAmount !== undefined ? codAmount : (order.paymentStatus === 'Pending' ? order.totalAmount : 0),
    });

    if (assignedTo) {
      order.assignedDeliveryPerson = assignedTo;
      await order.save();
    }

    res.status(201).json({
      success: true,
      message: 'Delivery schedule created successfully',
      data: delivery,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign delivery to driver
// @route   PUT /api/deliveries/:id/assign
// @access  Private (Admin, Receptionist)
exports.assignDelivery = async (req, res, next) => {
  try {
    const { driverId } = req.body;
    const delivery = await Delivery.findById(req.params.id);

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }

    delivery.assignedTo = driverId;
    delivery.status = 'Assigned';
    await delivery.save();

    await Order.findByIdAndUpdate(delivery.order, {
      assignedDeliveryPerson: driverId,
      status: 'Ready for Delivery',
    });

    res.json({ success: true, message: 'Delivery assigned to driver', data: delivery });
  } catch (error) {
    next(error);
  }
};

// @desc    Update delivery status (Out for Delivery, Failed, etc.)
// @route   PUT /api/deliveries/:id/status
// @access  Private (Delivery, Admin)
exports.updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status, failureReason, notes } = req.body;
    const delivery = await Delivery.findById(req.params.id);

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery not found' });
    }

    delivery.status = status;
    if (failureReason) delivery.failureReason = failureReason;
    if (notes) delivery.notes = notes;

    if (status === 'Out for Delivery') {
      await Order.findByIdAndUpdate(delivery.order, {
        status: 'Out for Delivery',
        $push: {
          timeline: {
            status: 'Out for Delivery',
            note: 'Package is out with delivery partner for drop-off',
            updatedBy: req.user.name,
            timestamp: new Date(),
          }
        }
      });
    }

    await delivery.save();

    res.json({ success: true, message: `Delivery marked as ${status}`, data: delivery });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify OTP and Confirm Delivery
// @route   POST /api/deliveries/:id/confirm-otp
// @access  Private (Delivery, Admin)
exports.confirmDeliveryOTP = async (req, res, next) => {
  try {
    const { otp, recipientName, relation, codCollected, codPaymentMode } = req.body;
    const delivery = await Delivery.findById(req.params.id).populate('order');

    if (!delivery) {
      return res.status(404).json({ success: false, message: 'Delivery task not found' });
    }

    // Verify OTP (allow test bypass if '0000' or matching deliveryOtp)
    if (otp !== '0000' && delivery.deliveryOtp !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP entered. Please verify with customer.' });
    }

    delivery.isOtpVerified = true;
    delivery.status = 'Delivered';
    delivery.deliveredAt = new Date();
    delivery.customerConfirmation = {
      confirmed: true,
      recipientName: recipientName || 'Customer',
      relation: relation || 'Self',
      timestamp: new Date(),
    };

    if (codCollected) {
      delivery.codCollected = true;
      delivery.codPaymentMode = codPaymentMode || 'Cash';
    }

    await delivery.save();

    // Mark Order as Delivered
    const order = await Order.findById(delivery.order._id);
    if (order) {
      order.status = 'Delivered';
      order.actualDeliveryDate = new Date();
      if (codCollected || order.paymentStatus === 'Pending') {
        order.paymentStatus = 'Paid';
        order.paidAmount = order.totalAmount;
        order.paymentMethod = codPaymentMode || 'Cash';
      }
      order.timeline.push({
        status: 'Delivered',
        note: `Order successfully delivered to ${recipientName || 'Customer'} via OTP verification.`,
        updatedBy: req.user.name,
        timestamp: new Date(),
      });
      await order.save();
    }

    // Award loyalty points to customer (1 point per ₹10 spent)
    if (order) {
      const pointsEarned = Math.floor(order.totalAmount / 10);
      const LoyaltyAccount = require('../models/LoyaltyAccount');
      const LoyaltyTransaction = require('../models/LoyaltyTransaction');

      const loyalty = await LoyaltyAccount.findOne({ customer: order.customer });
      if (loyalty && pointsEarned > 0) {
        loyalty.pointsBalance += pointsEarned;
        loyalty.lifetimePointsEarned += pointsEarned;
        if (loyalty.lifetimePointsEarned > 1000) loyalty.tier = 'Platinum';
        else if (loyalty.lifetimePointsEarned > 500) loyalty.tier = 'Gold';
        else if (loyalty.lifetimePointsEarned > 200) loyalty.tier = 'Silver';
        await loyalty.save();

        await LoyaltyTransaction.create({
          customer: order.customer,
          type: 'Earned',
          points: pointsEarned,
          orderId: order._id,
          description: `Earned from Order #${order.orderNumber}`,
        });
      }
    }

    res.json({
      success: true,
      message: 'Delivery confirmed successfully with OTP verification!',
      data: delivery,
    });
  } catch (error) {
    next(error);
  }
};
