const Staff = require('../models/Staff');
const User = require('../models/User');
const StaffAssignment = require('../models/StaffAssignment');
const Order = require('../models/Order');

// @desc    Get all staff members with role/department filter
// @route   GET /api/staff
// @access  Private (Admin, Receptionist)
exports.getStaffList = async (req, res, next) => {
  try {
    const { role, department, status } = req.query;
    const query = {};

    if (role && role !== 'all') query.role = role;
    if (department && department !== 'all') query.department = department;
    if (status && status !== 'all') query.status = status;

    const staffMembers = await Staff.find(query).sort({ role: 1, name: 1 });

    // Compute live active order count for each staff
    const enhancedStaff = await Promise.all(staffMembers.map(async (s) => {
      const activeCount = await Order.countDocuments({
        $or: [{ assignedStaff: s._id }, { assignedDeliveryPerson: s._id }],
        status: { $nin: ['Delivered', 'Cancelled'] }
      });
      return {
        ...s.toObject(),
        activeOrdersCount: activeCount,
      };
    }));

    res.json({ success: true, count: enhancedStaff.length, data: enhancedStaff });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new staff member (and User account)
// @route   POST /api/staff
// @access  Private (Admin)
exports.createStaff = async (req, res, next) => {
  try {
    const { name, email, password, phone, role, department, shift } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: password || 'Staff@123456',
      phone,
      role: role || 'staff',
    });

    const count = await Staff.countDocuments();
    const staffId = `STF-${100 + count + 1}`;

    const staff = await Staff.create({
      user: user._id,
      staffId,
      name,
      email: email.toLowerCase(),
      phone,
      role: role || 'staff',
      department: department || 'Washing & Processing',
      shift: shift || 'General (9 AM - 6 PM)',
    });

    res.status(201).json({
      success: true,
      message: 'Staff member registered successfully',
      data: staff,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update staff profile / shift
// @route   PUT /api/staff/:id
// @access  Private (Admin)
exports.updateStaff = async (req, res, next) => {
  try {
    const { name, phone, role, department, shift, status } = req.body;
    const staff = await Staff.findById(req.params.id);

    if (!staff) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    if (name) staff.name = name;
    if (phone) staff.phone = phone;
    if (role) staff.role = role;
    if (department) staff.department = department;
    if (shift) staff.shift = shift;
    if (status) staff.status = status;

    await staff.save();

    // Update linked user if name or role changed
    if (staff.user) {
      await User.findByIdAndUpdate(staff.user, { name: staff.name, phone: staff.phone, role: staff.role });
    }

    res.json({ success: true, message: 'Staff updated successfully', data: staff });
  } catch (error) {
    next(error);
  }
};

// @desc    Get staff assignments & performance
// @route   GET /api/staff/:id/assignments
// @access  Private
exports.getStaffAssignments = async (req, res, next) => {
  try {
    const assignments = await StaffAssignment.find({ staff: req.params.id })
      .populate('order', 'orderNumber status priority')
      .populate('garment', 'garmentId category stage')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: assignments.length, data: assignments });
  } catch (error) {
    next(error);
  }
};
