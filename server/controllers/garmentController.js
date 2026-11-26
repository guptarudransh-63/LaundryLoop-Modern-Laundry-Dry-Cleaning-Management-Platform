const Garment = require('../models/Garment');
const Order = require('../models/Order');
const QRCode = require('qrcode');

// @desc    Get all garments (supports filter by orderId, stage, condition)
// @route   GET /api/garments
// @access  Private
exports.getGarments = async (req, res, next) => {
  try {
    const { orderId, stage, isDamaged, isMissing, search } = req.query;
    const query = {};

    if (orderId) query.orderId = orderId;
    if (stage && stage !== 'all') query.stage = stage;
    if (isDamaged === 'true') query.isDamaged = true;
    if (isMissing === 'true') query.isMissing = true;
    if (search) {
      query.$or = [
        { garmentId: { $regex: search, $options: 'i' } },
        { orderNumber: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { color: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
      ];
    }

    const garments = await Garment.find(query)
      .populate('assignedStaff', 'name staffId department')
      .populate('orderId', 'orderNumber status priority customer')
      .sort({ updatedAt: -1 });

    res.json({ success: true, count: garments.length, data: garments });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single garment by garmentId or _id
// @route   GET /api/garments/:id
// @access  Private
exports.getGarmentById = async (req, res, next) => {
  try {
    let garment;
    if (req.params.id.startsWith('GRM-')) {
      garment = await Garment.findOne({ garmentId: req.params.id })
        .populate('orderId')
        .populate('assignedStaff');
    } else {
      garment = await Garment.findById(req.params.id)
        .populate('orderId')
        .populate('assignedStaff');
    }

    if (!garment) {
      return res.status(404).json({ success: false, message: 'Garment not found' });
    }

    res.json({ success: true, data: garment });
  } catch (error) {
    next(error);
  }
};

// @desc    Scan QR/Barcode and update garment stage or fetch info
// @route   POST /api/garments/scan
// @access  Private (Staff, Admin, Receptionist)
exports.scanGarment = async (req, res, next) => {
  try {
    const { code, targetStage, notes } = req.body;

    if (!code) {
      return res.status(400).json({ success: false, message: 'Barcode / QR code required' });
    }

    // Code might be 'GARMENT:GRM-2001-01:ORD-2001' or 'GRM-2001-01'
    let garmentId = code;
    if (code.includes(':')) {
      const parts = code.split(':');
      garmentId = parts[1] || code;
    }

    const garment = await Garment.findOne({ garmentId }).populate('orderId');
    if (!garment) {
      return res.status(404).json({ success: false, message: `No garment found with code ${garmentId}` });
    }

    if (targetStage) {
      garment.stage = targetStage;
      garment.stageHistory.push({
        stage: targetStage,
        updatedBy: req.user.name,
        notes: notes || `Updated via QR scan`,
        timestamp: new Date(),
      });
      await garment.save();
    }

    res.json({
      success: true,
      message: targetStage ? `Garment stage advanced to ${targetStage}` : 'Garment scanned successfully',
      data: garment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update garment processing stage
// @route   PUT /api/garments/:id/stage
// @access  Private (Staff, Admin)
exports.updateGarmentStage = async (req, res, next) => {
  try {
    const { stage, notes } = req.body;
    const garment = await Garment.findById(req.params.id);

    if (!garment) {
      return res.status(404).json({ success: false, message: 'Garment not found' });
    }

    garment.stage = stage;
    garment.stageHistory.push({
      stage,
      updatedBy: req.user.name,
      notes: notes || '',
      timestamp: new Date(),
    });

    await garment.save();

    // Check if all garments of this order are now in a certain stage to auto-advance order status
    const allGarments = await Garment.find({ orderId: garment.orderId });
    const allInSameStage = allGarments.every(g => g.stage === stage);
    if (allInSameStage) {
      const stageToOrderStatus = {
        'Washing': 'Washing',
        'Drying': 'Drying',
        'Ironing': 'Ironing',
        'Quality Check': 'Quality Check',
        'Ready': 'Ready for Delivery',
      };
      if (stageToOrderStatus[stage]) {
        await Order.findByIdAndUpdate(garment.orderId, {
          status: stageToOrderStatus[stage],
          $push: {
            timeline: {
              status: stageToOrderStatus[stage],
              note: `All garments reached ${stage} stage`,
              updatedBy: 'Automated Loop Engine',
              timestamp: new Date(),
            }
          }
        });
      }
    }

    res.json({ success: true, message: `Garment moved to ${stage}`, data: garment });
  } catch (error) {
    next(error);
  }
};

// @desc    Perform Quality Inspection on Garment
// @route   PUT /api/garments/:id/quality-check
// @access  Private (Staff, Admin)
exports.performQualityCheck = async (req, res, next) => {
  try {
    const { passed, qualityNotes } = req.body;
    const garment = await Garment.findById(req.params.id);

    if (!garment) {
      return res.status(404).json({ success: false, message: 'Garment not found' });
    }

    garment.qualityPassed = Boolean(passed);
    garment.qualityNotes = qualityNotes || (passed ? 'Quality approved' : 'Requires re-cleaning / rework');
    if (passed) {
      garment.stage = 'Packaging';
      garment.stageHistory.push({
        stage: 'Packaging',
        updatedBy: req.user.name,
        notes: `Quality check passed: ${garment.qualityNotes}`,
        timestamp: new Date(),
      });
    }

    await garment.save();

    res.json({
      success: true,
      message: passed ? 'Garment passed quality check' : 'Garment flagged for quality issues',
      data: garment,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Flag damaged, stained, or missing garment
// @route   PUT /api/garments/:id/flag
// @access  Private (Staff, Admin)
exports.flagGarment = async (req, res, next) => {
  try {
    const { isDamaged, damageNotes, isMissing, stains } = req.body;
    const garment = await Garment.findById(req.params.id);

    if (!garment) {
      return res.status(404).json({ success: false, message: 'Garment not found' });
    }

    if (isDamaged !== undefined) garment.isDamaged = isDamaged;
    if (damageNotes) garment.damageNotes = damageNotes;
    if (isMissing !== undefined) garment.isMissing = isMissing;
    if (stains && Array.isArray(stains)) garment.stains = stains;

    garment.stageHistory.push({
      stage: garment.stage,
      updatedBy: req.user.name,
      notes: `Flag update: ${isDamaged ? 'Damaged: ' + damageNotes : ''} ${isMissing ? 'Reported Missing' : ''}`,
      timestamp: new Date(),
    });

    await garment.save();

    res.json({ success: true, message: 'Garment flags updated', data: garment });
  } catch (error) {
    next(error);
  }
};
