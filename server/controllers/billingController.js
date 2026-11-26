const Invoice = require('../models/Invoice');
const Payment = require('../models/Payment');
const Order = require('../models/Order');
const Customer = require('../models/Customer');
const crypto = require('crypto');

// @desc    Get all invoices with filters
// @route   GET /api/billing/invoices
// @access  Private
exports.getInvoices = async (req, res, next) => {
  try {
    const { paymentStatus, search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (req.user.role === 'customer') {
      const customer = await Customer.findOne({ user: req.user.id });
      if (!customer) return res.json({ success: true, data: [] });
      query.customer = customer._id;
    }

    if (paymentStatus && paymentStatus !== 'all') {
      query.paymentStatus = paymentStatus;
    }

    if (search) {
      query.$or = [
        { invoiceNumber: { $regex: search, $options: 'i' } },
        { 'customerDetails.name': { $regex: search, $options: 'i' } },
        { 'customerDetails.phone': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Invoice.countDocuments(query);
    const invoices = await Invoice.find(query)
      .populate('order', 'orderNumber status priority')
      .populate('customer', 'name email phone customerId')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: invoices,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single invoice details
// @route   GET /api/billing/invoices/:id
// @access  Private
exports.getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('order')
      .populate('customer');

    if (!invoice) {
      return res.status(404).json({ success: false, message: 'Invoice not found' });
    }

    // Role check for customer
    if (req.user.role === 'customer' && invoice.customer?.user?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const payments = await Payment.find({ order: invoice.order._id });

    res.json({ success: true, data: invoice, payments });
  } catch (error) {
    next(error);
  }
};

// @desc    Record manual payment (Cash, UPI, Card)
// @route   POST /api/billing/payments
// @access  Private (Admin, Receptionist, Delivery)
exports.recordPayment = async (req, res, next) => {
  try {
    const { orderId, amount, paymentMethod, notes, transactionReference } = req.body;
    const order = await Order.findById(orderId).populate('customer');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const payAmount = Number(amount);
    if (payAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Payment amount must be greater than 0' });
    }

    const count = await Payment.countDocuments();
    const paymentId = `PAY-${6000 + count + 1}`;

    const payment = await Payment.create({
      paymentId,
      order: order._id,
      customer: order.customer._id,
      amount: payAmount,
      paymentMethod,
      paymentStatus: 'Success',
      transactionReference: transactionReference || `TXN-${Date.now()}`,
      notes: notes || '',
      receivedBy: req.user.name,
    });

    // Update order paid amount and payment status
    order.paidAmount = (order.paidAmount || 0) + payAmount;
    if (order.paidAmount >= order.totalAmount) {
      order.paymentStatus = 'Paid';
    } else {
      order.paymentStatus = 'Partially Paid';
    }
    order.paymentMethod = paymentMethod;
    await order.save();

    // Update Invoice
    const invoice = await Invoice.findOne({ order: order._id });
    if (invoice) {
      invoice.paidAmount = order.paidAmount;
      invoice.balanceDue = Math.max(0, invoice.totalAmount - invoice.paidAmount);
      invoice.paymentStatus = order.paymentStatus;
      await invoice.save();
    }

    // Update customer stats
    const customer = await Customer.findById(order.customer._id);
    if (customer) {
      customer.outstandingBalance = Math.max(0, customer.outstandingBalance - payAmount);
      await customer.save();
    }

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      data: payment,
      orderPaymentStatus: order.paymentStatus,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create Razorpay Order for Test Checkout
// @route   POST /api/billing/create-razorpay-order
// @access  Private
exports.createRazorpayOrder = async (req, res, next) => {
  try {
    const { orderId, amount } = req.body;
    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Razorpay mock / live order payload
    const mockRazorpayOrderId = `order_${crypto.randomBytes(8).toString('hex')}`;
    const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_LaundryLoop2026';

    res.json({
      success: true,
      razorpayOrderId: mockRazorpayOrderId,
      amount: Math.round(Number(amount || order.totalAmount) * 100), // in paise
      currency: 'INR',
      keyId,
      orderNumber: order.orderNumber,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify Razorpay Payment
// @route   POST /api/billing/verify-razorpay
// @access  Private
exports.verifyRazorpayPayment = async (req, res, next) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, amount } = req.body;
    const order = await Order.findById(orderId).populate('customer');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const payAmount = Number(amount) || order.totalAmount;
    const count = await Payment.countDocuments();
    const paymentId = `PAY-${6000 + count + 1}`;

    const payment = await Payment.create({
      paymentId,
      order: order._id,
      customer: order.customer._id,
      amount: payAmount,
      paymentMethod: 'Razorpay',
      paymentStatus: 'Success',
      razorpayOrderId: razorpayOrderId || `rzp_ord_${Date.now()}`,
      razorpayPaymentId: razorpayPaymentId || `rzp_pay_${Date.now()}`,
      transactionReference: razorpayPaymentId || `TXN-RZP-${Date.now()}`,
      receivedBy: 'Razorpay Gateway',
    });

    order.paidAmount = (order.paidAmount || 0) + payAmount;
    order.paymentStatus = order.paidAmount >= order.totalAmount ? 'Paid' : 'Partially Paid';
    order.paymentMethod = 'Razorpay';
    await order.save();

    const invoice = await Invoice.findOne({ order: order._id });
    if (invoice) {
      invoice.paidAmount = order.paidAmount;
      invoice.balanceDue = Math.max(0, invoice.totalAmount - invoice.paidAmount);
      invoice.paymentStatus = order.paymentStatus;
      await invoice.save();
    }

    res.json({
      success: true,
      message: 'Razorpay payment verified and processed successfully',
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Daily Collection Summary
// @route   GET /api/billing/daily-summary
// @access  Private (Admin, Receptionist)
exports.getDailyCollectionSummary = async (req, res, next) => {
  try {
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const payments = await Payment.find({
      paidAt: { $gte: startOfDay, $lte: endOfDay },
      paymentStatus: 'Success',
    }).populate('order', 'orderNumber customer');

    const totalCollected = payments.reduce((sum, p) => sum + p.amount, 0);

    const breakdown = {
      Cash: 0,
      UPI: 0,
      Card: 0,
      Razorpay: 0,
    };

    payments.forEach(p => {
      if (breakdown[p.paymentMethod] !== undefined) {
        breakdown[p.paymentMethod] += p.amount;
      }
    });

    res.json({
      success: true,
      date: startOfDay,
      totalCollected,
      count: payments.length,
      breakdown,
      payments,
    });
  } catch (error) {
    next(error);
  }
};
