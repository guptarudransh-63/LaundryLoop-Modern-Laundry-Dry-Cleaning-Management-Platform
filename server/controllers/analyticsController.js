const Order = require('../models/Order');
const Customer = require('../models/Customer');
const Pickup = require('../models/Pickup');
const Delivery = require('../models/Delivery');
const Payment = require('../models/Payment');
const Service = require('../models/Service');
const Garment = require('../models/Garment');

// @desc    Get comprehensive dashboard overview statistics (All dynamic from DB)
// @route   GET /api/analytics/overview
// @access  Private (Admin, Receptionist)
exports.getOverviewStats = async (req, res, next) => {
  try {
    const today = new Date();
    const startOfToday = new Date(today.setHours(0, 0, 0, 0));
    const endOfToday = new Date(today.setHours(23, 59, 59, 999));

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);

    // 1. Order counts
    const totalOrders = await Order.countDocuments();
    const ordersReceivedToday = await Order.countDocuments({
      createdAt: { $gte: startOfToday, $lte: endOfToday }
    });
    const ordersInProcessing = await Order.countDocuments({
      status: { $in: ['Sorting', 'Washing', 'Drying', 'Ironing', 'Quality Check'] }
    });
    const ordersReadyForDelivery = await Order.countDocuments({
      status: 'Ready for Delivery'
    });
    const completedOrders = await Order.countDocuments({
      status: 'Delivered'
    });

    // 2. Pickup & Delivery stats
    const pendingPickups = await Pickup.countDocuments({
      status: { $in: ['Scheduled', 'Assigned', 'In Transit'] }
    });
    const scheduledDeliveries = await Delivery.countDocuments({
      status: { $in: ['Pending', 'Assigned', 'Out for Delivery'] }
    });

    // 3. Customers
    const totalRegisteredCustomers = await Customer.countDocuments({ isActive: true });

    // 4. Financials (Monthly revenue, outstanding, AOV)
    const monthlyPayments = await Payment.aggregate([
      {
        $match: {
          paidAt: { $gte: startOfMonth, $lte: endOfMonth },
          paymentStatus: 'Success'
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);
    const monthlyRevenue = monthlyPayments[0]?.total || 0;

    // Total outstanding across unpaid/partially paid orders
    const unpaidOrders = await Order.aggregate([
      {
        $match: {
          paymentStatus: { $in: ['Pending', 'Partially Paid'] },
          status: { $ne: 'Cancelled' }
        }
      },
      {
        $group: {
          _id: null,
          totalOutstanding: { $sum: { $subtract: ['$totalAmount', '$paidAmount'] } },
          totalRevenue: { $sum: '$paidAmount' }
        }
      }
    ]);
    const outstandingPayments = unpaidOrders[0]?.totalOutstanding || 0;

    // Average Order Value (AOV)
    const aovResult = await Order.aggregate([
      {
        $match: { status: { $ne: 'Cancelled' } }
      },
      {
        $group: {
          _id: null,
          avgValue: { $avg: '$totalAmount' }
        }
      }
    ]);
    const averageOrderValue = Math.round(aovResult[0]?.avgValue || 0);

    // Completion Rate
    const nonCancelledCount = await Order.countDocuments({ status: { $ne: 'Cancelled' } });
    const orderCompletionRate = nonCancelledCount > 0
      ? Math.round((completedOrders / nonCancelledCount) * 100)
      : 0;

    res.json({
      success: true,
      data: {
        totalOrders,
        ordersReceivedToday,
        ordersInProcessing,
        ordersReadyForDelivery,
        completedOrders,
        pendingPickups,
        scheduledDeliveries,
        totalRegisteredCustomers,
        monthlyRevenue,
        outstandingPayments,
        averageOrderValue,
        orderCompletionRate,
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get chart data for revenue, order volume, service demand & status distribution
// @route   GET /api/analytics/charts
// @access  Private (Admin, Receptionist)
exports.getChartData = async (req, res, next) => {
  try {
    const { timeRange = '30d' } = req.query;
    const days = timeRange === '7d' ? 7 : (timeRange === '90d' ? 90 : 30);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    startDate.setHours(0, 0, 0, 0);

    // 1. Daily Revenue & Volume trend
    const dailyData = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: { $ne: 'Cancelled' }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Delivered'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // 2. Service Demand Breakdown
    const serviceDemand = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.serviceName',
          count: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.itemTotal' }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 6 }
    ]);

    // 3. Status Distribution
    const statusDistribution = await Order.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // 4. Delivery performance
    const deliveryStats = await Delivery.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    // 5. Garment stage distribution
    const garmentStageDistribution = await Garment.aggregate([
      {
        $group: {
          _id: '$stage',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        dailyTrend: dailyData.map(d => ({
          date: d._id,
          revenue: d.revenue,
          orders: d.orders,
          completed: d.completed,
        })),
        serviceDemand: serviceDemand.map(s => ({
          name: s._id || 'Standard Laundry',
          itemsCount: s.count,
          revenue: s.totalRevenue,
        })),
        statusDistribution: statusDistribution.map(s => ({
          status: s._id,
          count: s.count,
        })),
        deliveryStats: deliveryStats.map(d => ({
          status: d._id,
          count: d.count,
        })),
        garmentStageDistribution: garmentStageDistribution.map(g => ({
          stage: g._id,
          count: g.count,
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export Analytics Data as CSV compatible rows
// @route   GET /api/analytics/export
// @access  Private (Admin)
exports.exportReportData = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('customer', 'name phone email customerId')
      .sort({ createdAt: -1 })
      .lean();

    const rows = orders.map(o => ({
      OrderNumber: o.orderNumber,
      CustomerName: o.customer?.name || 'N/A',
      CustomerPhone: o.customer?.phone || 'N/A',
      OrderType: o.orderType,
      Priority: o.priority,
      Status: o.status,
      ItemsCount: o.totalGarmentsCount,
      Subtotal: o.subtotal,
      TaxAmount: o.taxAmount,
      Discount: o.discountAmount,
      TotalAmount: o.totalAmount,
      PaidAmount: o.paidAmount,
      PaymentStatus: o.paymentStatus,
      PaymentMethod: o.paymentMethod,
      CreatedAt: new Date(o.createdAt).toISOString(),
    }));

    res.json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    next(error);
  }
};
