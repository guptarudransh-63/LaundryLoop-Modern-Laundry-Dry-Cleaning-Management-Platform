const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Garment = require('../models/Garment');
const Invoice = require('../models/Invoice');
const Notification = require('../models/Notification');
const Coupon = require('../models/Coupon');
const QRCode = require('qrcode');

// @desc    Get all orders with rich filtering, searching & pagination
// @route   GET /api/orders
// @access  Private
exports.getOrders = async (req, res, next) => {
  try {
    const { status, orderType, priority, search, page = 1, limit = 10, customerId } = req.query;
    const query = {};

    // Customer can only see their own orders
    if (req.user.role === 'customer') {
      const customer = await Customer.findOne({ user: req.user.id });
      if (!customer) {
        return res.json({ success: true, data: [], pagination: { total: 0 } });
      }
      query.customer = customer._id;
    } else if (customerId) {
      query.customer = customerId;
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (orderType && orderType !== 'all') {
      query.orderType = orderType;
    }

    if (priority && priority !== 'all') {
      query.priority = priority;
    }

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: 'i' } },
        { 'pickupAddress.street': { $regex: search, $options: 'i' } },
        { specialInstructions: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('customer', 'name email phone customerId loyaltyPoints')
      .populate('assignedStaff', 'name staffId department')
      .populate('assignedDeliveryPerson', 'name staffId phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: orders,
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

// @desc    Get single order details by ID or orderNumber
// @route   GET /api/orders/:id
// @access  Private
exports.getOrderById = async (req, res, next) => {
  try {
    let order;
    if (req.params.id.startsWith('ORD-')) {
      order = await Order.findOne({ orderNumber: req.params.id })
        .populate('customer')
        .populate('garments')
        .populate('assignedStaff')
        .populate('assignedDeliveryPerson');
    } else {
      order = await Order.findById(req.params.id)
        .populate('customer')
        .populate('garments')
        .populate('assignedStaff')
        .populate('assignedDeliveryPerson');
    }

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Role check: customer can only view their own order
    if (req.user.role === 'customer' && order.customer?.user?.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied to this order' });
    }

    const invoice = await Invoice.findOne({ order: order._id });

    res.json({
      success: true,
      data: order,
      invoice,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
exports.createOrder = async (req, res, next) => {
  try {
    const {
      customerId,
      orderType,
      priority,
      items,
      pickupAddress,
      deliveryAddress,
      pickupDate,
      pickupTimeSlot,
      couponCode,
      specialInstructions,
      initialGarments
    } = req.body;

    let targetCustomerId = customerId;
    if (req.user.role === 'customer') {
      const customer = await Customer.findOne({ user: req.user.id });
      if (!customer) {
        return res.status(400).json({ success: false, message: 'Customer profile not found' });
      }
      targetCustomerId = customer._id;
    }

    const customerRecord = await Customer.findById(targetCustomerId);
    if (!customerRecord) {
      return res.status(404).json({ success: false, message: 'Selected customer not found' });
    }

    // Generate unique order number
    const count = await Order.countDocuments();
    const orderNumber = `ORD-${2000 + count + 1}`;

    // Subtotal calculation
    let subtotal = 0;
    const formattedItems = (items || []).map(item => {
      const quantity = Number(item.quantity) || 1;
      const unitPrice = Number(item.unitPrice) || 0;
      const weightKg = Number(item.weightKg) || 0;
      const itemTotal = weightKg > 0 ? unitPrice * weightKg : unitPrice * quantity;
      subtotal += itemTotal;
      return {
        service: item.service,
        serviceName: item.serviceName || 'Standard Laundry',
        garmentCategory: item.garmentCategory || 'General Garment',
        itemName: item.itemName || 'Garment item',
        unitPrice,
        quantity,
        weightKg,
        itemTotal,
        specialInstructions: item.specialInstructions || '',
      };
    });

    // Express Surcharge
    let expressSurcharge = 0;
    if (priority === 'Express') {
      expressSurcharge = Math.round(subtotal * 0.25);
    } else if (priority === 'Urgent') {
      expressSurcharge = Math.round(subtotal * 0.50);
    }

    // Coupon discount calculation
    let discountAmount = 0;
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
      if (coupon && new Date(coupon.validUntil) >= new Date()) {
        if (subtotal >= coupon.minOrderValue) {
          if (coupon.discountType === 'percentage') {
            discountAmount = Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscountAmount);
          } else {
            discountAmount = Math.min(coupon.discountValue, subtotal);
          }
          coupon.usedCount += 1;
          await coupon.save();
        }
      }
    }

    const deliveryFee = subtotal > 500 ? 0 : 50; // Free delivery over ₹500
    const taxableAmount = Math.max(0, subtotal + expressSurcharge - discountAmount);
    const taxRate = 18;
    const taxAmount = Math.round((taxableAmount * taxRate) / 100);
    const totalAmount = taxableAmount + taxAmount + deliveryFee;

    // Estimated delivery calculation (48 hours standard, 24 hours express)
    const hoursToAdd = priority === 'Urgent' ? 12 : (priority === 'Express' ? 24 : 48);
    const estimatedDelivery = new Date(Date.now() + hoursToAdd * 60 * 60 * 1000);

    // Generate Order QR code
    const qrString = `LAUNDRYLOOP:${orderNumber}:${customerRecord.customerId}:${totalAmount}`;
    const qrCodeUrl = await QRCode.toDataURL(qrString);

    const order = await Order.create({
      orderNumber,
      customer: customerRecord._id,
      orderType: orderType || 'Regular Laundry',
      priority: priority || 'Standard',
      status: 'Order Placed',
      items: formattedItems,
      pickupAddress: pickupAddress || customerRecord.addresses?.[0] || { street: '123 Main St', city: 'Metro City', postalCode: '560001' },
      deliveryAddress: deliveryAddress || pickupAddress || customerRecord.addresses?.[0] || { street: '123 Main St', city: 'Metro City', postalCode: '560001' },
      pickupDate: pickupDate || new Date(),
      pickupTimeSlot: pickupTimeSlot || '10:00 AM - 12:00 PM',
      estimatedDeliveryDate: estimatedDelivery,
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      couponCode: couponCode || '',
      expressSurcharge,
      deliveryFee,
      totalAmount,
      specialInstructions: specialInstructions || customerRecord.specialInstructions || '',
      qrCodeUrl,
      timeline: [{
        status: 'Order Placed',
        note: 'Order successfully created and registered into LaundryLoop system.',
        updatedBy: req.user.name,
        timestamp: new Date(),
      }]
    });

    // Create Garments if provided or auto-generate from items
    const garmentList = [];
    if (initialGarments && initialGarments.length > 0) {
      for (let i = 0; i < initialGarments.length; i++) {
        const g = initialGarments[i];
        const garmentId = `GRM-${orderNumber.split('-')[1]}-${(i + 1).toString().padStart(2, '0')}`;
        const gQr = await QRCode.toDataURL(`GARMENT:${garmentId}:${orderNumber}`);
        const garment = await Garment.create({
          garmentId,
          orderId: order._id,
          orderNumber: order.orderNumber,
          category: g.category || 'Shirt',
          brand: g.brand || '',
          color: g.color || 'Multi/Plain',
          fabric: g.fabric || 'Cotton',
          conditionNotes: g.conditionNotes || 'Inspected on intake',
          specialCareInstructions: g.specialCareInstructions || '',
          qrCode: gQr,
          stage: 'Received',
          stageHistory: [{ stage: 'Received', updatedBy: req.user.name, timestamp: new Date() }]
        });
        garmentList.push(garment._id);
      }
    } else {
      // Auto-create garment entries corresponding to items count
      let gIndex = 1;
      for (const item of formattedItems) {
        for (let q = 0; q < Math.min(item.quantity, 10); q++) {
          const garmentId = `GRM-${orderNumber.split('-')[1]}-${gIndex.toString().padStart(2, '0')}`;
          const gQr = await QRCode.toDataURL(`GARMENT:${garmentId}:${orderNumber}`);
          const garment = await Garment.create({
            garmentId,
            orderId: order._id,
            orderNumber: order.orderNumber,
            category: item.garmentCategory || 'Shirt',
            color: 'Assorted',
            fabric: 'Cotton Blend',
            conditionNotes: 'Intake logged',
            qrCode: gQr,
            stage: 'Received',
            stageHistory: [{ stage: 'Received', updatedBy: req.user.name, timestamp: new Date() }]
          });
          garmentList.push(garment._id);
          gIndex++;
        }
      }
    }

    order.garments = garmentList;
    await order.save();

    // Auto-generate Invoice
    const invoiceCount = await Invoice.countDocuments();
    const invoiceNumber = `INV-${3000 + invoiceCount + 1}`;
    await Invoice.create({
      invoiceNumber,
      order: order._id,
      customer: customerRecord._id,
      dueDate: estimatedDelivery,
      customerDetails: {
        name: customerRecord.name,
        email: customerRecord.email,
        phone: customerRecord.phone,
        address: order.deliveryAddress,
      },
      items: formattedItems.map(i => ({
        description: `${i.serviceName} - ${i.itemName}`,
        quantity: i.quantity,
        rate: i.unitPrice,
        amount: i.itemTotal,
      })),
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      expressSurcharge,
      deliveryFee,
      totalAmount,
      balanceDue: totalAmount,
      paymentStatus: 'Pending',
    });

    // Update customer stats
    customerRecord.orderCount += 1;
    await customerRecord.save();

    // Create Notification
    await Notification.create({
      user: customerRecord.user,
      title: 'Order Confirmed!',
      message: `Your laundry order #${orderNumber} has been received and scheduled for pickup.`,
      type: 'order',
      link: `/customer/orders/${order._id}`,
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status with timeline & quality checks
// @route   PUT /api/orders/:id/status
// @access  Private (Staff, Admin, Receptionist, Delivery)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note, qualityNotes } = req.body;
    const order = await Order.findById(req.params.id).populate('customer');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Section 7 Requirement: Prevent orders from being marked ready until quality check is complete!
    if (status === 'Ready for Delivery') {
      const garments = await Garment.find({ orderId: order._id });
      const failedOrUnchecked = garments.some(g => !g.qualityPassed && !g.isDamaged);
      if (failedOrUnchecked && garments.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Quality check gate: Cannot mark order ready until all garments pass quality inspection.'
        });
      }
      order.qualityCheckPassed = true;
    }

    if (status === 'Quality Check' && qualityNotes) {
      order.qualityCheckNotes = qualityNotes;
    }

    if (status === 'Delivered') {
      order.actualDeliveryDate = new Date();
      // If payment was pending and delivered, update payment or handle COD
      if (order.paymentStatus === 'Pending') {
        order.paymentStatus = 'Paid';
        order.paidAmount = order.totalAmount;
      }
      // Update customer total spend
      const customer = await Customer.findById(order.customer._id);
      if (customer) {
        customer.totalSpent += order.totalAmount;
        if (customer.totalSpent > 5000 || customer.orderCount >= 5) {
          customer.isFrequent = true;
        }
        await customer.save();
      }
    }

    order.status = status;
    order.timeline.push({
      status,
      note: note || `Status updated to ${status}`,
      updatedBy: req.user.name,
      timestamp: new Date(),
    });

    await order.save();

    // Create In-App Notification for customer
    if (order.customer && order.customer.user) {
      await Notification.create({
        user: order.customer.user,
        title: `Order Update: #${order.orderNumber}`,
        message: `Your order is now in stage: ${status}`,
        type: 'order',
        link: `/customer/orders/${order._id}`,
      });
    }

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign staff or delivery personnel to order
// @route   PUT /api/orders/:id/assign
// @access  Private (Admin, Receptionist)
exports.assignStaff = async (req, res, next) => {
  try {
    const { staffId, deliveryPersonId } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (staffId) {
      order.assignedStaff = staffId;
      order.timeline.push({
        status: order.status,
        note: `Assigned processing staff to order`,
        updatedBy: req.user.name,
        timestamp: new Date(),
      });
    }

    if (deliveryPersonId) {
      order.assignedDeliveryPerson = deliveryPersonId;
      order.timeline.push({
        status: order.status,
        note: `Assigned delivery personnel to order`,
        updatedBy: req.user.name,
        timestamp: new Date(),
      });
    }

    await order.save();

    res.json({
      success: true,
      message: 'Staff assigned successfully',
      data: order,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
exports.cancelOrder = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (['Washing', 'Drying', 'Ironing', 'Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(order.status)) {
      return res.status(400).json({
        success: false,
        message: 'Order is already in processing/transit and cannot be cancelled.',
      });
    }

    order.status = 'Cancelled';
    order.timeline.push({
      status: 'Cancelled',
      note: reason || 'Order cancelled by customer/staff.',
      updatedBy: req.user.name,
      timestamp: new Date(),
    });

    await order.save();

    res.json({ success: true, message: 'Order cancelled successfully', data: order });
  } catch (error) {
    next(error);
  }
};
