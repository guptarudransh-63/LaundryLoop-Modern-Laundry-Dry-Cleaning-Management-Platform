const Customer = require('../models/Customer');
const Address = require('../models/Address');
const Order = require('../models/Order');
const User = require('../models/User');

// @desc    Get all customers with pagination, search, and filters
// @route   GET /api/customers
// @access  Private (Admin, Receptionist)
exports.getCustomers = async (req, res, next) => {
  try {
    const { search, status, sort, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { customerId: { $regex: search, $options: 'i' } },
      ];
    }

    if (status === 'active') query.isActive = true;
    if (status === 'inactive') query.isActive = false;
    if (status === 'frequent') query.isFrequent = true;

    let sortOptions = { createdAt: -1 };
    if (sort === 'spent_desc') sortOptions = { totalSpent: -1 };
    if (sort === 'orders_desc') sortOptions = { orderCount: -1 };
    if (sort === 'name_asc') sortOptions = { name: 1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Customer.countDocuments(query);
    const customers = await Customer.find(query)
      .populate('addresses')
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: customers,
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

// @desc    Get single customer details by ID with orders and addresses
// @route   GET /api/customers/:id
// @access  Private
exports.getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('addresses');
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    // Authorization check: customer can only view own profile
    if (req.user.role === 'customer' && customer.user && customer.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const orders = await Order.find({ customer: customer._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: customer,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new customer manually
// @route   POST /api/customers
// @access  Private (Admin, Receptionist)
exports.createCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, preferredService, detergentPreference, specialInstructions, street, landmark, city, state, postalCode } = req.body;

    const existing = await Customer.findOne({ $or: [{ email: email.toLowerCase() }, { phone }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Customer with this email or phone already exists' });
    }

    const count = await Customer.countDocuments();
    const customerId = `CUST-${1000 + count + 1}`;

    const customer = await Customer.create({
      customerId,
      name,
      email: email.toLowerCase(),
      phone,
      preferredService: preferredService || 'Wash and Fold',
      detergentPreference: detergentPreference || 'Standard Hypoallergenic',
      specialInstructions: specialInstructions || '',
    });

    if (street && postalCode) {
      const address = await Address.create({
        customerId: customer._id,
        label: 'Home',
        street,
        landmark: landmark || '',
        city: city || 'Metro City',
        state: state || 'State',
        postalCode,
        isDefault: true,
      });

      customer.addresses.push(address._id);
      await customer.save();
    }

    const populated = await Customer.findById(customer._id).populate('addresses');

    res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update customer details
// @route   PUT /api/customers/:id
// @access  Private
exports.updateCustomer = async (req, res, next) => {
  try {
    const { name, phone, preferredService, detergentPreference, specialInstructions, isActive } = req.body;
    let customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (name) customer.name = name;
    if (phone) customer.phone = phone;
    if (preferredService) customer.preferredService = preferredService;
    if (detergentPreference) customer.detergentPreference = detergentPreference;
    if (specialInstructions !== undefined) customer.specialInstructions = specialInstructions;
    if (isActive !== undefined && req.user.role === 'admin') customer.isActive = isActive;

    await customer.save();

    res.json({
      success: true,
      message: 'Customer updated successfully',
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add address to customer
// @route   POST /api/customers/:id/addresses
// @access  Private
exports.addAddress = async (req, res, next) => {
  try {
    const { label, street, landmark, city, state, postalCode, isDefault } = req.body;
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }

    if (isDefault) {
      await Address.updateMany({ customerId: customer._id }, { isDefault: false });
    }

    const address = await Address.create({
      customerId: customer._id,
      label: label || 'Home',
      street,
      landmark: landmark || '',
      city: city || 'Metro City',
      state: state || 'State',
      postalCode,
      isDefault: Boolean(isDefault),
    });

    customer.addresses.push(address._id);
    await customer.save();

    res.status(201).json({
      success: true,
      message: 'Address added successfully',
      data: address,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete address
// @route   DELETE /api/customers/addresses/:addressId
// @access  Private
exports.deleteAddress = async (req, res, next) => {
  try {
    const address = await Address.findById(req.params.addressId);
    if (!address) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    await Customer.findByIdAndUpdate(address.customerId, {
      $pull: { addresses: address._id }
    });

    await address.deleteOne();

    res.json({ success: true, message: 'Address deleted successfully' });
  } catch (error) {
    next(error);
  }
};
