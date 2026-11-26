const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Staff = require('../models/Staff');
const LoyaltyAccount = require('../models/LoyaltyAccount');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'laundryloop_super_secret_jwt_key_2026_secure', {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists' });
    }

    const assignedRole = role && ['admin', 'receptionist', 'staff', 'delivery'].includes(role) && req.user?.role === 'admin'
      ? role
      : 'customer';

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      phone: phone || '',
      role: assignedRole,
    });

    let customerProfile = null;
    let staffProfile = null;

    if (user.role === 'customer') {
      const count = await Customer.countDocuments();
      const customerId = `CUST-${1000 + count + 1}`;
      
      customerProfile = await Customer.create({
        user: user._id,
        customerId,
        name: user.name,
        email: user.email,
        phone: user.phone || '9876543210',
      });

      // Generate unique referral code for loyalty
      const referralCode = `LOOP${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      await LoyaltyAccount.create({
        customer: customerProfile._id,
        pointsBalance: 50, // Welcome bonus 50 points
        lifetimePointsEarned: 50,
        tier: 'Bronze',
        referralCode,
      });
    } else {
      const count = await Staff.countDocuments();
      const staffId = `STF-${100 + count + 1}`;
      staffProfile = await Staff.create({
        user: user._id,
        staffId,
        name: user.name,
        email: user.email,
        phone: user.phone || '9876543210',
        role: user.role,
      });
    }

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        customerId: customerProfile ? customerProfile.customerId : null,
        staffId: staffProfile ? staffProfile.staffId : null,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    user.lastLogin = Date.now();
    await user.save({ validateBeforeSave: false });

    let customerProfile = null;
    let staffProfile = null;

    if (user.role === 'customer') {
      customerProfile = await Customer.findOne({ user: user._id }).populate('addresses');
    } else {
      staffProfile = await Staff.findOne({ user: user._id });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        customer: customerProfile,
        staff: staffProfile,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    let customerProfile = null;
    let staffProfile = null;

    if (user.role === 'customer') {
      customerProfile = await Customer.findOne({ user: user._id }).populate('addresses');
    } else {
      staffProfile = await Staff.findOne({ user: user._id });
    }

    res.json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        customer: customerProfile,
        staff: staffProfile,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, avatar } = req.body;
    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (avatar !== undefined) user.avatar = avatar;

    await user.save();

    if (user.role === 'customer') {
      await Customer.findOneAndUpdate({ user: user._id }, { name: user.name, phone: user.phone });
    } else {
      await Staff.findOneAndUpdate({ user: user._id }, { name: user.name, phone: user.phone });
    }

    res.json({ success: true, message: 'Profile updated successfully', user });
  } catch (error) {
    next(error);
  }
};
