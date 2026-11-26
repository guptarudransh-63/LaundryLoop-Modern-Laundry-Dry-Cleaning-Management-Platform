const Pickup = require('../models/Pickup');
const Customer = require('../models/Customer');
const Order = require('../models/Order');
const Notification = require('../models/Notification');

// Available standard slots
const ALL_SLOTS = [
  '08:00 AM - 10:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM'
];

// @desc    Get available pickup slots for a given date
// @route   GET /api/pickups/slots
// @access  Private
exports.getAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

    const booked = await Pickup.aggregate([
      {
        $match: {
          scheduledDate: { $gte: startOfDay, $lte: endOfDay },
          status: { $nin: ['Cancelled', 'Failed'] }
        }
      },
      {
        $group: {
          _id: '$timeSlot',
          count: { $sum: 1 }
        }
      }
    ]);

    const bookingMap = {};
    booked.forEach(b => {
      bookingMap[b._id] = b.count;
    });

    const maxBookingsPerSlot = 5;
    const slotAvailability = ALL_SLOTS.map(slot => ({
      slot,
      bookedCount: bookingMap[slot] || 0,
      capacity: maxBookingsPerSlot,
      isAvailable: (bookingMap[slot] || 0) < maxBookingsPerSlot,
    }));

    res.json({ success: true, date: startOfDay, slots: slotAvailability });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all pickups with filters
// @route   GET /api/pickups
// @access  Private
exports.getPickups = async (req, res, next) => {
  try {
    const { status, date, assignedTo } = req.query;
    const query = {};

    if (req.user.role === 'customer') {
      const customer = await Customer.findOne({ user: req.user.id });
      if (!customer) return res.json({ success: true, data: [] });
      query.customer = customer._id;
    } else if (req.user.role === 'delivery') {
      // Show assigned pickups
      const staffRecord = await require('../models/Staff').findOne({ user: req.user.id });
      if (staffRecord) {
        query.assignedTo = staffRecord._id;
      }
    }

    if (status && status !== 'all') query.status = status;
    if (assignedTo) query.assignedTo = assignedTo;

    if (date) {
      const d = new Date(date);
      const startOfDay = new Date(d.setHours(0, 0, 0, 0));
      const endOfDay = new Date(d.setHours(23, 59, 59, 999));
      query.scheduledDate = { $gte: startOfDay, $lte: endOfDay };
    }

    const pickups = await Pickup.find(query)
      .populate('customer', 'name phone email customerId')
      .populate('assignedTo', 'name phone staffId')
      .populate('order', 'orderNumber status')
      .sort({ scheduledDate: 1, createdAt: -1 });

    res.json({ success: true, count: pickups.length, data: pickups });
  } catch (error) {
    next(error);
  }
};

// @desc    Schedule a new pickup
// @route   POST /api/pickups
// @access  Private
exports.createPickup = async (req, res, next) => {
  try {
    const {
      customerId,
      scheduledDate,
      timeSlot,
      address,
      serviceType,
      notes,
      estimatedItemsCount,
      recurring,
    } = req.body;

    let targetCustomerId = customerId;
    if (req.user.role === 'customer') {
      const cust = await Customer.findOne({ user: req.user.id });
      if (!cust) return res.status(400).json({ success: false, message: 'Customer profile required' });
      targetCustomerId = cust._id;
    }

    const customerRecord = await Customer.findById(targetCustomerId);
    if (!customerRecord) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Verify slot capacity
    const targetD = new Date(scheduledDate);
    const startOfDay = new Date(targetD.setHours(0, 0, 0, 0));
    const endOfDay = new Date(targetD.setHours(23, 59, 59, 999));

    const existingCount = await Pickup.countDocuments({
      scheduledDate: { $gte: startOfDay, $lte: endOfDay },
      timeSlot,
      status: { $nin: ['Cancelled', 'Failed'] }
    });

    if (existingCount >= 5) {
      return res.status(400).json({ success: false, message: `Time slot ${timeSlot} on this date is fully booked. Please choose another.` });
    }

    const count = await Pickup.countDocuments();
    const pickupId = `PCK-${4000 + count + 1}`;

    const pickup = await Pickup.create({
      pickupId,
      customer: customerRecord._id,
      address: address || customerRecord.addresses?.[0] || { street: '123 Main St', city: 'Metro City', postalCode: '560001' },
      scheduledDate: new Date(scheduledDate),
      timeSlot,
      serviceType: serviceType || 'Wash and Fold',
      notes: notes || '',
      estimatedItemsCount: Number(estimatedItemsCount) || 1,
      recurring: recurring || { isRecurring: false, frequency: 'None' },
      status: 'Scheduled',
    });

    // Notify Admins
    await Notification.create({
      roleTarget: 'admin',
      title: 'New Pickup Scheduled',
      message: `Pickup #${pickupId} requested by ${customerRecord.name} for ${timeSlot}`,
      type: 'pickup',
      link: '/admin/pickups',
    });

    res.status(201).json({
      success: true,
      message: 'Pickup scheduled successfully',
      data: pickup,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Assign pickup to driver
// @route   PUT /api/pickups/:id/assign
// @access  Private (Admin, Receptionist)
exports.assignPickup = async (req, res, next) => {
  try {
    const { driverId } = req.body;
    const pickup = await Pickup.findById(req.params.id);

    if (!pickup) {
      return res.status(404).json({ success: false, message: 'Pickup not found' });
    }

    pickup.assignedTo = driverId;
    pickup.status = 'Assigned';
    await pickup.save();

    res.json({ success: true, message: 'Driver assigned to pickup', data: pickup });
  } catch (error) {
    next(error);
  }
};

// @desc    Update pickup status (In Transit, Completed, Failed, Cancelled)
// @route   PUT /api/pickups/:id/status
// @access  Private
exports.updatePickupStatus = async (req, res, next) => {
  try {
    const { status, failureReason, notes } = req.body;
    const pickup = await Pickup.findById(req.params.id).populate('customer');

    if (!pickup) {
      return res.status(404).json({ success: false, message: 'Pickup not found' });
    }

    pickup.status = status;
    if (failureReason) pickup.failureReason = failureReason;
    if (notes) pickup.notes = notes;
    if (status === 'Completed') {
      pickup.completedAt = new Date();
      if (pickup.order) {
        await Order.findByIdAndUpdate(pickup.order, {
          status: 'Picked Up',
          $push: {
            timeline: {
              status: 'Picked Up',
              note: 'Garments successfully picked up by driver',
              updatedBy: req.user.name,
              timestamp: new Date(),
            }
          }
        });
      }
    }

    await pickup.save();

    res.json({ success: true, message: `Pickup status updated to ${status}`, data: pickup });
  } catch (error) {
    next(error);
  }
};
