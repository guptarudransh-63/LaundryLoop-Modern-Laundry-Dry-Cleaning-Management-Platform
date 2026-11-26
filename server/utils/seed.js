const dotenv = require('dotenv');
const QRCode = require('qrcode');

dotenv.config({ path: `${__dirname}/../.env` });

const connectDB = require('../config/db');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Address = require('../models/Address');
const Service = require('../models/Service');
const Order = require('../models/Order');
const Garment = require('../models/Garment');
const Pickup = require('../models/Pickup');
const Delivery = require('../models/Delivery');
const Staff = require('../models/Staff');
const Payment = require('../models/Payment');
const Invoice = require('../models/Invoice');
const Coupon = require('../models/Coupon');
const LoyaltyAccount = require('../models/LoyaltyAccount');
const LoyaltyTransaction = require('../models/LoyaltyTransaction');
const Notification = require('../models/Notification');
const Review = require('../models/Review');

const seedDB = async () => {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await connectDB();
    console.log('[Seed] Connected to MongoDB database successfully.');

    // Clear old data
    console.log('[Seed] Cleaning existing collections...');
    const seededModels = [
      User,
      Customer,
      Address,
      Service,
      Order,
      Garment,
      Pickup,
      Delivery,
      Staff,
      Payment,
      Invoice,
      Coupon,
      LoyaltyAccount,
      LoyaltyTransaction,
      Notification,
      Review,
    ];
    await Promise.all(seededModels.map((Model) => Model.deleteMany()));
    // Drop any stale indexes from prior schemas (e.g. legacy paymentReference_1)
    await Promise.all(seededModels.map((Model) => Model.syncIndexes()));

    console.log('[Seed] Seeding Users and Staff...');
    // 1. Users
    const adminUser = await User.create({
      name: 'Vikram Mehta (Owner)',
      email: 'admin@laundryloop.com',
      password: 'Admin@123',
      role: 'admin',
      phone: '+91 98765 00001',
    });

    const receptionistUser = await User.create({
      name: 'Ananya Roy',
      email: 'reception@laundryloop.com',
      password: 'Reception@123',
      role: 'receptionist',
      phone: '+91 98765 00002',
    });

    const staffUser1 = await User.create({
      name: 'Ramesh Kumar (Laundry Specialist)',
      email: 'staff@laundryloop.com',
      password: 'Staff@123',
      role: 'staff',
      phone: '+91 98765 00003',
    });

    const staffUser2 = await User.create({
      name: 'Sunita Devi (Quality Inspector)',
      email: 'qc@laundryloop.com',
      password: 'Qc@123',
      role: 'staff',
      phone: '+91 98765 00004',
    });

    const deliveryUser = await User.create({
      name: 'Deepak Verma (Express Rider)',
      email: 'driver@laundryloop.com',
      password: 'Driver@123',
      role: 'delivery',
      phone: '+91 98765 00005',
    });

    // Customer Users
    const customerUser1 = await User.create({
      name: 'John Doe',
      email: 'john.doe@example.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 98111 22233',
    });

    const customerUser2 = await User.create({
      name: 'Sarah Smith',
      email: 'sarah.smith@example.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 98222 33344',
    });

    const customerUser3 = await User.create({
      name: 'Rajesh Patel',
      email: 'rajesh.patel@example.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 98333 44455',
    });

    const customerUser4 = await User.create({
      name: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      password: 'Customer@123',
      role: 'customer',
      phone: '+91 98444 55566',
    });

    // 2. Staff Profiles
    const adminStaff = await Staff.create({
      user: adminUser._id,
      staffId: 'STF-101',
      name: adminUser.name,
      email: adminUser.email,
      phone: adminUser.phone,
      role: 'admin',
      department: 'Operations & Admin',
      shift: 'General (9 AM - 6 PM)',
    });

    const receptionStaff = await Staff.create({
      user: receptionistUser._id,
      staffId: 'STF-102',
      name: receptionistUser.name,
      email: receptionistUser.email,
      phone: receptionistUser.phone,
      role: 'receptionist',
      department: 'Front Desk & Billing',
      shift: 'Morning (7 AM - 3 PM)',
    });

    const washingStaff = await Staff.create({
      user: staffUser1._id,
      staffId: 'STF-103',
      name: staffUser1.name,
      email: staffUser1.email,
      phone: staffUser1.phone,
      role: 'staff',
      department: 'Washing & Processing',
      shift: 'Morning (7 AM - 3 PM)',
      completedTasksCount: 142,
    });

    const qcStaff = await Staff.create({
      user: staffUser2._id,
      staffId: 'STF-104',
      name: staffUser2.name,
      email: staffUser2.email,
      phone: staffUser2.phone,
      role: 'staff',
      department: 'Quality Control & Packing',
      shift: 'General (9 AM - 6 PM)',
      completedTasksCount: 98,
    });

    const deliveryStaff = await Staff.create({
      user: deliveryUser._id,
      staffId: 'STF-105',
      name: deliveryUser.name,
      email: deliveryUser.email,
      phone: deliveryUser.phone,
      role: 'delivery',
      department: 'Logistics & Delivery',
      shift: 'General (9 AM - 6 PM)',
      completedTasksCount: 210,
    });

    // 3. Customers & Addresses
    console.log('[Seed] Seeding Customers and Addresses...');
    const cust1 = await Customer.create({
      user: customerUser1._id,
      customerId: 'CUST-1001',
      name: customerUser1.name,
      email: customerUser1.email,
      phone: customerUser1.phone,
      preferredService: 'Wash and Fold',
      detergentPreference: 'Organic Eco-Friendly',
      specialInstructions: 'Please use cold water for delicates',
      orderCount: 4,
      totalSpent: 3850,
      outstandingBalance: 0,
      loyaltyPoints: 385,
      isFrequent: true,
    });

    const addr1 = await Address.create({
      customerId: cust1._id,
      label: 'Home',
      street: 'Flat 402, Sunshine Meadows, Whitefield',
      landmark: 'Near Forum Shantiniketan',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560066',
      isDefault: true,
    });
    cust1.addresses.push(addr1._id);
    await cust1.save();

    const cust2 = await Customer.create({
      user: customerUser2._id,
      customerId: 'CUST-1002',
      name: customerUser2.name,
      email: customerUser2.email,
      phone: customerUser2.phone,
      preferredService: 'Dry Cleaning',
      detergentPreference: 'Fragrance-Free / Sensitive',
      specialInstructions: 'Wooden hangers for blazer suits please',
      orderCount: 6,
      totalSpent: 7200,
      outstandingBalance: 650,
      loyaltyPoints: 720,
      isFrequent: true,
    });

    const addr2 = await Address.create({
      customerId: cust2._id,
      label: 'Office',
      street: 'RMZ Ecoworld, Tower 4B, 3rd Floor, Bellandur',
      landmark: 'Outer Ring Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560103',
      isDefault: true,
    });
    cust2.addresses.push(addr2._id);
    await cust2.save();

    const cust3 = await Customer.create({
      user: customerUser3._id,
      customerId: 'CUST-1003',
      name: customerUser3.name,
      email: customerUser3.email,
      phone: customerUser3.phone,
      preferredService: 'Wash & Iron',
      detergentPreference: 'Lavender Fresh',
      specialInstructions: 'Extra starch on formal shirt collars',
      orderCount: 2,
      totalSpent: 1450,
      outstandingBalance: 0,
      loyaltyPoints: 145,
    });

    const addr3 = await Address.create({
      customerId: cust3._id,
      label: 'Apartment',
      street: 'Villa 18, Green Glen Layout, HSR Sector 2',
      landmark: 'Opposite BDA Complex',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560102',
      isDefault: true,
    });
    cust3.addresses.push(addr3._id);
    await cust3.save();

    const cust4 = await Customer.create({
      user: customerUser4._id,
      customerId: 'CUST-1004',
      name: customerUser4.name,
      email: customerUser4.email,
      phone: customerUser4.phone,
      preferredService: 'Premium Garment Care',
      detergentPreference: 'Standard Hypoallergenic',
      specialInstructions: 'Steam press only for Banarasi Sarees',
      orderCount: 1,
      totalSpent: 950,
      outstandingBalance: 950,
      loyaltyPoints: 95,
    });

    const addr4 = await Address.create({
      customerId: cust4._id,
      label: 'Home',
      street: '12th Cross, Indiranagar 2nd Stage',
      landmark: 'Near Toit Pub',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      isDefault: true,
    });
    cust4.addresses.push(addr4._id);
    await cust4.save();

    // 4. Services Catalog
    console.log('[Seed] Seeding Services...');
    const services = await Service.insertMany([
      {
        name: 'Wash & Fold Daily',
        category: 'Wash & Fold',
        description: 'Machine washed with premium liquid detergent, tumbled dry, and neatly folded. Ideal for t-shirts, towels, and casuals.',
        pricingModel: 'per_kg',
        unitPrice: 99,
        minWeight: 3,
        turnaroundHours: 48,
        expressSurchargePercent: 30,
        taxRate: 18,
        icon: 'Shirt',
        isActive: true,
      },
      {
        name: 'Wash & Steam Ironing',
        category: 'Wash & Iron',
        description: 'Complete gentle wash, disinfectant rinse, and professional Italian vacuum steam iron for a crisp crease.',
        pricingModel: 'per_item',
        unitPrice: 45,
        minQuantity: 5,
        turnaroundHours: 48,
        expressSurchargePercent: 25,
        taxRate: 18,
        icon: 'Sparkles',
        isActive: true,
      },
      {
        name: 'Gentle Dry Cleaning',
        category: 'Dry Cleaning',
        description: 'Hydrocarbon eco-friendly solvent dry cleaning for delicate fabrics, woolens, silks, and formal wear.',
        pricingModel: 'per_item',
        unitPrice: 160,
        minQuantity: 1,
        turnaroundHours: 48,
        expressSurchargePercent: 40,
        taxRate: 18,
        icon: 'ShieldCheck',
        isActive: true,
      },
      {
        name: 'Executive Suit / Blazer Dry Clean',
        category: 'Dry Cleaning',
        description: 'Specialized 2-piece/3-piece suit care with lapel shaping, stain treatment, and breathable packaging.',
        pricingModel: 'per_item',
        unitPrice: 350,
        minQuantity: 1,
        turnaroundHours: 48,
        expressSurchargePercent: 35,
        taxRate: 18,
        icon: 'Briefcase',
        isActive: true,
      },
      {
        name: 'Pure Silk Saree Spa',
        category: 'Premium Garment Care',
        description: 'Pre-inspection, chemical-free stain treatment, gentle roll press, and acid-free tissue paper wrapping.',
        pricingModel: 'per_item',
        unitPrice: 280,
        minQuantity: 1,
        turnaroundHours: 72,
        expressSurchargePercent: 50,
        taxRate: 18,
        icon: 'Crown',
        isActive: true,
      },
      {
        name: 'Steam Press / Iron Only',
        category: 'Ironing Only',
        description: 'High-pressure vacuum steam ironing for crisp wrinkle-free finish on your pre-washed clothing.',
        pricingModel: 'per_item',
        unitPrice: 25,
        minQuantity: 5,
        turnaroundHours: 24,
        expressSurchargePercent: 20,
        taxRate: 18,
        icon: 'Flame',
        isActive: true,
      },
      {
        name: 'Heavy Comforter & Blanket Care',
        category: 'Household & Linens',
        description: 'Anti-microbial deep cleaning for double comforters, quilts, duvets, and thick blankets.',
        pricingModel: 'per_item',
        unitPrice: 390,
        minQuantity: 1,
        turnaroundHours: 72,
        expressSurchargePercent: 30,
        taxRate: 18,
        icon: 'Home',
        isActive: true,
      },
      {
        name: 'Express 24-Hour Rush Laundry',
        category: 'Express Service',
        description: 'Guaranteed 24-hour turnaround for urgent travel and business requirements. Priority processing.',
        pricingModel: 'per_kg',
        unitPrice: 150,
        minWeight: 3,
        turnaroundHours: 24,
        expressSurchargePercent: 0,
        taxRate: 18,
        icon: 'Zap',
        isActive: true,
      },
      {
        name: 'Premium Leather & Sneaker Spa',
        category: 'Shoe & Bag Spa',
        description: 'Deep exterior scrubbing, sole restoration, insole disinfection, suede revival, and odor neutralization.',
        pricingModel: 'per_item',
        unitPrice: 450,
        minQuantity: 1,
        turnaroundHours: 96,
        expressSurchargePercent: 40,
        taxRate: 18,
        icon: 'Footprints',
        isActive: true,
      }
    ]);

    // 5. Coupons
    console.log('[Seed] Seeding Coupons & Loyalty Accounts...');
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 90);

    await Coupon.insertMany([
      {
        code: 'WELCOME50',
        description: '50% off on your first laundry order up to ₹200',
        discountType: 'percentage',
        discountValue: 50,
        minOrderValue: 300,
        maxDiscountAmount: 200,
        validUntil: futureDate,
        usageLimit: 500,
      },
      {
        code: 'FLAT100',
        description: 'Flat ₹100 discount on orders above ₹600',
        discountType: 'fixed',
        discountValue: 100,
        minOrderValue: 600,
        maxDiscountAmount: 100,
        validUntil: futureDate,
        usageLimit: 200,
      },
      {
        code: 'EXPRESS20',
        description: '20% off on Express 24-hour service',
        discountType: 'percentage',
        discountValue: 20,
        minOrderValue: 500,
        maxDiscountAmount: 300,
        validUntil: futureDate,
        usageLimit: 100,
      }
    ]);

    // Loyalty Accounts
    await LoyaltyAccount.create({
      customer: cust1._id,
      pointsBalance: cust1.loyaltyPoints,
      lifetimePointsEarned: cust1.loyaltyPoints + 100,
      tier: 'Gold',
      referralCode: 'LOOPJOHN88',
      referredCount: 2,
    });

    await LoyaltyAccount.create({
      customer: cust2._id,
      pointsBalance: cust2.loyaltyPoints,
      lifetimePointsEarned: cust2.loyaltyPoints + 200,
      tier: 'Platinum',
      referralCode: 'LOOPSARAH99',
      referredCount: 4,
    });

    await LoyaltyAccount.create({
      customer: cust3._id,
      pointsBalance: cust3.loyaltyPoints,
      lifetimePointsEarned: cust3.loyaltyPoints,
      tier: 'Bronze',
      referralCode: 'LOOPRAJ55',
    });

    await LoyaltyAccount.create({
      customer: cust4._id,
      pointsBalance: cust4.loyaltyPoints,
      lifetimePointsEarned: cust4.loyaltyPoints,
      tier: 'Bronze',
      referralCode: 'LOOPPRIYA22',
    });

    // 6. Orders and Garments (across various stages)
    console.log('[Seed] Seeding Orders and Garments across 13 stages...');

    const orderTemplates = [
      {
        customer: cust1,
        address: addr1,
        orderType: 'Wash and Fold',
        priority: 'Standard',
        status: 'Delivered',
        paymentStatus: 'Paid',
        paymentMethod: 'UPI',
        items: [
          { service: services[0]._id, serviceName: services[0].name, garmentCategory: 'T-Shirts & Shorts', itemName: 'Regular Wash & Fold (4 kg)', unitPrice: 99, quantity: 1, weightKg: 4, itemTotal: 396 },
          { service: services[5]._id, serviceName: services[5].name, garmentCategory: 'Cotton Shirt', itemName: 'Formal Shirt Steam Press', unitPrice: 25, quantity: 4, weightKg: 0, itemTotal: 100 },
        ],
        daysAgo: 5,
      },
      {
        customer: cust2,
        address: addr2,
        orderType: 'Dry Cleaning',
        priority: 'Express',
        status: 'Out for Delivery',
        paymentStatus: 'Paid',
        paymentMethod: 'Razorpay',
        items: [
          { service: services[3]._id, serviceName: services[3].name, garmentCategory: 'Suit (2-Piece)', itemName: 'Raymond Tuxedo & Blazer Dry Clean', unitPrice: 350, quantity: 2, weightKg: 0, itemTotal: 700 },
          { service: services[2]._id, serviceName: services[2].name, garmentCategory: 'Dress / Gown', itemName: 'Evening Silk Cocktail Dress', unitPrice: 160, quantity: 1, weightKg: 0, itemTotal: 160 },
        ],
        daysAgo: 2,
      },
      {
        customer: cust3,
        address: addr3,
        orderType: 'Wash and Fold',
        priority: 'Standard',
        status: 'Washing',
        paymentStatus: 'Pending',
        paymentMethod: 'Pending',
        items: [
          { service: services[0]._id, serviceName: services[0].name, garmentCategory: 'Bedsheet / Linens', itemName: 'King Size Cotton Bedsheet Set', unitPrice: 99, quantity: 1, weightKg: 5, itemTotal: 495 },
        ],
        daysAgo: 1,
      },
      {
        customer: cust4,
        address: addr4,
        orderType: 'Premium Garment Care',
        priority: 'Urgent',
        status: 'Quality Check',
        paymentStatus: 'Partially Paid',
        paymentMethod: 'Card',
        items: [
          { service: services[4]._id, serviceName: services[4].name, garmentCategory: 'Silk Saree', itemName: 'Kanjeevaram Bridal Silk Saree', unitPrice: 280, quantity: 2, weightKg: 0, itemTotal: 560 },
          { service: services[6]._id, serviceName: services[6].name, garmentCategory: 'Winter Coat', itemName: 'Heavy Wool Quilt', unitPrice: 390, quantity: 1, weightKg: 0, itemTotal: 390 },
        ],
        daysAgo: 1,
      },
      {
        customer: cust1,
        address: addr1,
        orderType: 'Dry Cleaning',
        priority: 'Standard',
        status: 'Ready for Delivery',
        paymentStatus: 'Paid',
        paymentMethod: 'Cash',
        items: [
          { service: services[1]._id, serviceName: services[1].name, garmentCategory: 'Shirt', itemName: 'Linen Casual Shirts', unitPrice: 45, quantity: 5, weightKg: 0, itemTotal: 225 },
          { service: services[2]._id, serviceName: services[2].name, garmentCategory: 'Trousers / Jeans', itemName: 'Wool Formal Trousers', unitPrice: 160, quantity: 2, weightKg: 0, itemTotal: 320 },
        ],
        daysAgo: 3,
      },
      {
        customer: cust2,
        address: addr2,
        orderType: 'Express Service',
        priority: 'Express',
        status: 'Drying',
        paymentStatus: 'Pending',
        paymentMethod: 'Pending',
        items: [
          { service: services[7]._id, serviceName: services[7].name, garmentCategory: 'General Garment', itemName: 'Express 24h Wash (3.5 kg)', unitPrice: 150, quantity: 1, weightKg: 3.5, itemTotal: 525 },
        ],
        daysAgo: 0,
      },
      {
        customer: cust3,
        address: addr3,
        orderType: 'Ironing Only',
        priority: 'Standard',
        status: 'Sorting',
        paymentStatus: 'Pending',
        paymentMethod: 'Pending',
        items: [
          { service: services[5]._id, serviceName: services[5].name, garmentCategory: 'Shirt', itemName: 'Office Formal Wear Pressing', unitPrice: 25, quantity: 12, weightKg: 0, itemTotal: 300 },
        ],
        daysAgo: 0,
      },
      {
        customer: cust4,
        address: addr4,
        orderType: 'Regular Laundry',
        priority: 'Standard',
        status: 'Pickup Scheduled',
        paymentStatus: 'Pending',
        paymentMethod: 'Pending',
        items: [
          { service: services[0]._id, serviceName: services[0].name, garmentCategory: 'General Garment', itemName: 'Weekly Household Wash', unitPrice: 99, quantity: 1, weightKg: 6, itemTotal: 594 },
        ],
        daysAgo: 0,
      }
    ];

    let orderIndex = 2001;
    let invIndex = 3001;
    let payIndex = 6001;
    let pckIndex = 4001;
    let dlvIndex = 5001;

    for (const t of orderTemplates) {
      const orderNumber = `ORD-${orderIndex++}`;
      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - t.daysAgo);

      const subtotal = t.items.reduce((sum, item) => sum + item.itemTotal, 0);
      const expressSurcharge = t.priority === 'Express' ? Math.round(subtotal * 0.25) : (t.priority === 'Urgent' ? Math.round(subtotal * 0.5) : 0);
      const deliveryFee = subtotal > 500 ? 0 : 50;
      const taxAmount = Math.round(((subtotal + expressSurcharge) * 18) / 100);
      const totalAmount = subtotal + expressSurcharge + deliveryFee + taxAmount;
      const paidAmount = t.paymentStatus === 'Paid' ? totalAmount : (t.paymentStatus === 'Partially Paid' ? Math.round(totalAmount / 2) : 0);

      const qrString = `LAUNDRYLOOP:${orderNumber}:${t.customer.customerId}:${totalAmount}`;
      const qrCodeUrl = await QRCode.toDataURL(qrString);

      const timeline = [
        { status: 'Order Placed', note: 'Order registered online', updatedBy: 'System', timestamp: orderDate },
        { status: 'Pickup Scheduled', note: 'Pickup slot confirmed', updatedBy: 'Ananya Roy', timestamp: new Date(orderDate.getTime() + 1 * 3600000) },
      ];

      if (['Picked Up', 'Received at Facility', 'Sorting', 'Washing', 'Drying', 'Ironing', 'Quality Check', 'Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status)) {
        timeline.push({ status: 'Picked Up', note: 'Rider collected laundry package', updatedBy: 'Deepak Verma', timestamp: new Date(orderDate.getTime() + 4 * 3600000) });
        timeline.push({ status: 'Received at Facility', note: 'Intake scanned at processing center', updatedBy: 'Ramesh Kumar', timestamp: new Date(orderDate.getTime() + 6 * 3600000) });
      }

      if (['Washing', 'Drying', 'Ironing', 'Quality Check', 'Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status)) {
        timeline.push({ status: 'Sorting', note: 'Sorted by fabric & color', updatedBy: 'Ramesh Kumar', timestamp: new Date(orderDate.getTime() + 8 * 3600000) });
        timeline.push({ status: 'Washing', note: 'Tumbled in commercial washing drum', updatedBy: 'Ramesh Kumar', timestamp: new Date(orderDate.getTime() + 12 * 3600000) });
      }

      if (['Drying', 'Ironing', 'Quality Check', 'Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status)) {
        timeline.push({ status: 'Drying', note: 'Hot air tumble drying completed', updatedBy: 'Ramesh Kumar', timestamp: new Date(orderDate.getTime() + 16 * 3600000) });
      }

      if (['Ironing', 'Quality Check', 'Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status)) {
        timeline.push({ status: 'Ironing', note: 'Vacuum steam press completed', updatedBy: 'Ramesh Kumar', timestamp: new Date(orderDate.getTime() + 20 * 3600000) });
      }

      if (['Quality Check', 'Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status)) {
        timeline.push({ status: 'Quality Check', note: 'Inspector checked all buttons, seams & stains', updatedBy: 'Sunita Devi', timestamp: new Date(orderDate.getTime() + 22 * 3600000) });
      }

      if (['Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status)) {
        timeline.push({ status: 'Ready for Delivery', note: 'Packaged in dust-free garment polybag', updatedBy: 'Sunita Devi', timestamp: new Date(orderDate.getTime() + 24 * 3600000) });
      }

      if (['Out for Delivery', 'Delivered'].includes(t.status)) {
        timeline.push({ status: 'Out for Delivery', note: 'Dispatched with delivery rider Deepak Verma', updatedBy: 'Deepak Verma', timestamp: new Date(orderDate.getTime() + 28 * 3600000) });
      }

      if (t.status === 'Delivered') {
        timeline.push({ status: 'Delivered', note: 'Order handed to customer, OTP verified', updatedBy: 'Deepak Verma', timestamp: new Date(orderDate.getTime() + 32 * 3600000) });
      }

      const order = await Order.create({
        orderNumber,
        customer: t.customer._id,
        orderType: t.orderType,
        priority: t.priority,
        status: t.status,
        items: t.items,
        pickupAddress: t.address,
        deliveryAddress: t.address,
        pickupDate: orderDate,
        pickupTimeSlot: '10:00 AM - 12:00 PM',
        estimatedDeliveryDate: new Date(orderDate.getTime() + 48 * 3600000),
        actualDeliveryDate: t.status === 'Delivered' ? new Date(orderDate.getTime() + 32 * 3600000) : null,
        subtotal,
        taxRate: 18,
        taxAmount,
        discountAmount: 0,
        expressSurcharge,
        deliveryFee,
        totalAmount,
        paidAmount,
        paymentStatus: t.paymentStatus,
        paymentMethod: t.paymentMethod,
        specialInstructions: t.customer.specialInstructions,
        qualityCheckPassed: ['Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status),
        qualityCheckNotes: 'All garments inspected and cleared quality threshold.',
        qrCodeUrl,
        assignedStaff: washingStaff._id,
        assignedDeliveryPerson: deliveryStaff._id,
        timeline,
        createdAt: orderDate,
      });

      // Create Garments for this order
      const garmentIds = [];
      let gNum = 1;
      for (const it of t.items) {
        for (let q = 0; q < Math.min(it.quantity, 4); q++) {
          const garmentId = `GRM-${orderNumber.split('-')[1]}-${gNum.toString().padStart(2, '0')}`;
          const gQr = await QRCode.toDataURL(`GARMENT:${garmentId}:${orderNumber}`);
          const garmentStageMap = {
            'Delivered': 'Ready',
            'Out for Delivery': 'Ready',
            'Ready for Delivery': 'Packaging',
            'Quality Check': 'Quality Check',
            'Drying': 'Drying',
            'Washing': 'Washing',
            'Sorting': 'Sorting',
            'Pickup Scheduled': 'Received',
          };

          const garment = await Garment.create({
            garmentId,
            orderId: order._id,
            orderNumber: order.orderNumber,
            category: it.garmentCategory || 'Shirt',
            brand: q % 2 === 0 ? 'Zara / Marks & Spencer' : 'Van Heusen',
            color: ['Navy Blue', 'Classic White', 'Sky Blue', 'Charcoal Grey'][q % 4],
            fabric: 'Cotton Blend',
            conditionNotes: 'Good, no pre-existing tears',
            stains: q === 1 ? [{ location: 'Collar', type: 'Sweat', note: 'Pre-treated with active enzyme' }] : [],
            qrCode: gQr,
            stage: garmentStageMap[t.status] || 'Washing',
            qualityPassed: ['Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status),
            qualityNotes: 'Seams and press verified clean',
            assignedStaff: washingStaff._id,
            createdAt: orderDate,
          });
          garmentIds.push(garment._id);
          gNum++;
        }
      }

      order.garments = garmentIds;
      await order.save();

      // Create Invoice
      const invoiceNumber = `INV-${invIndex++}`;
      await Invoice.create({
        invoiceNumber,
        order: order._id,
        customer: t.customer._id,
        invoiceDate: orderDate,
        dueDate: new Date(orderDate.getTime() + 48 * 3600000),
        customerDetails: {
          name: t.customer.name,
          email: t.customer.email,
          phone: t.customer.phone,
          address: t.address,
        },
        items: t.items.map(i => ({
          description: `${i.serviceName} - ${i.itemName}`,
          quantity: i.quantity,
          rate: i.unitPrice,
          amount: i.itemTotal,
        })),
        subtotal,
        taxRate: 18,
        taxAmount,
        discountAmount: 0,
        expressSurcharge,
        deliveryFee,
        totalAmount,
        paidAmount,
        balanceDue: Math.max(0, totalAmount - paidAmount),
        paymentStatus: t.paymentStatus,
        createdAt: orderDate,
      });

      // Create Payment Record if paid
      if (t.paymentStatus === 'Paid' || t.paymentStatus === 'Partially Paid') {
        await Payment.create({
          paymentId: `PAY-${payIndex++}`,
          order: order._id,
          customer: t.customer._id,
          amount: paidAmount,
          paymentMethod: t.paymentMethod,
          paymentStatus: 'Success',
          transactionReference: `TXN-${Date.now()}-${payIndex}`,
          paidAt: orderDate,
        });
      }

      // Pickups & Deliveries
      await Pickup.create({
        pickupId: `PCK-${pckIndex++}`,
        order: order._id,
        customer: t.customer._id,
        address: t.address,
        scheduledDate: orderDate,
        timeSlot: '10:00 AM - 12:00 PM',
        serviceType: t.orderType,
        status: t.status === 'Pickup Scheduled' ? 'Scheduled' : 'Completed',
        assignedTo: deliveryStaff._id,
        completedAt: t.status !== 'Pickup Scheduled' ? new Date(orderDate.getTime() + 3 * 3600000) : null,
      });

      if (['Ready for Delivery', 'Out for Delivery', 'Delivered'].includes(t.status)) {
        await Delivery.create({
          deliveryId: `DLV-${dlvIndex++}`,
          order: order._id,
          customer: t.customer._id,
          address: t.address,
          scheduledDate: new Date(orderDate.getTime() + 48 * 3600000),
          timeSlot: '02:00 PM - 04:00 PM',
          status: t.status === 'Ready for Delivery' ? 'Assigned' : (t.status === 'Out for Delivery' ? 'Out for Delivery' : 'Delivered'),
          assignedTo: deliveryStaff._id,
          deliveryOtp: '4829',
          isOtpVerified: t.status === 'Delivered',
          customerConfirmation: {
            confirmed: t.status === 'Delivered',
            recipientName: t.customer.name,
            relation: 'Self',
            timestamp: t.status === 'Delivered' ? new Date(orderDate.getTime() + 32 * 3600000) : null,
          },
          codAmount: t.paymentStatus === 'Pending' ? totalAmount : 0,
          codCollected: t.status === 'Delivered' && t.paymentStatus === 'Paid' && t.paymentMethod === 'Cash',
          deliveredAt: t.status === 'Delivered' ? new Date(orderDate.getTime() + 32 * 3600000) : null,
        });
      }
    }

    // 7. Reviews
    console.log('[Seed] Seeding Reviews and In-App Notifications...');
    const deliveredOrder = await Order.findOne({ status: 'Delivered' }).populate('customer');
    if (deliveredOrder) {
      await Review.create({
        order: deliveredOrder._id,
        customer: deliveredOrder.customer._id,
        rating: 5,
        comment: 'Exceptional dry cleaning quality! The suit looked immaculate and smelled fresh. Punctual delivery rider.',
        serviceQualityRating: 5,
        deliveryRating: 5,
        adminReply: 'Thank you John! We pride ourselves on fine Italian steam pressing for formal wear.',
      });
    }

    // 8. Notifications
    await Notification.create({
      roleTarget: 'admin',
      title: 'Facility Rush Alert',
      message: '3 Express rush orders scheduled for washing stage today.',
      type: 'order',
      link: '/admin/orders',
    });

    await Notification.create({
      user: customerUser1._id,
      title: 'Order Delivered!',
      message: 'Your order has been safely delivered to your doorstep. Rate your experience!',
      type: 'delivery',
      link: '/customer/orders',
    });

    console.log('[Seed] Database seeded with 100% realistic production records successfully!');
    process.exit(0);
  } catch (error) {
    console.error('[Seed] Error during seeding:', error);
    process.exit(1);
  }
};

seedDB();
