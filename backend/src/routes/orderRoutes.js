const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');
const { getCloudinary } = require('../config/cloudinary');

const router = express.Router();

function normalizePhoneDigits(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  return digits.length > 9 ? digits.slice(-9) : digits;
}

async function generateOrderNumber() {
  const last = await Order.findOne().sort({ createdAt: -1 }).select('orderNumber').lean();
  let nextNum = 1001;
  if (last?.orderNumber) {
    const match = String(last.orderNumber).match(/(\d+)$/);
    if (match) {
      nextNum = Math.max(1001, parseInt(match[1], 10) + 1);
    }
  }

  for (let i = 0; i < 10; i += 1) {
    const candidate = `SA-${nextNum + i}`;
    const exists = await Order.findOne({ orderNumber: candidate }).select('_id').lean();
    if (!exists) return candidate;
  }
  return `SA-${Date.now().toString().slice(-6)}`;
}

// POST /api/orders (authenticated customer checkout)
router.post('/', protect, async (req, res, next) => {
  try {
    const { customer = {}, items = [], paymentMethod = 'bank_transfer', paymentSlip = null } =
      req.body;

    const name = String(customer.name || req.user.name || '').trim();
    const phone = String(customer.phone || req.user.phone || '').trim();
    const address = String(customer.address || req.user.address || '').trim();

    if (!name || !phone || !address) {
      return res.status(400).json({
        message: 'Full name, phone/WhatsApp number, and delivery address are required.',
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your order has no items.' });
    }

    const allowedMethods = ['bank_transfer', 'whatsapp_later', 'cod'];
    const method = allowedMethods.includes(paymentMethod) ? paymentMethod : 'bank_transfer';

    const slipUrl = paymentSlip?.url ? String(paymentSlip.url).trim() : '';
    const slipPublicId = paymentSlip?.publicId ? String(paymentSlip.publicId).trim() : '';

    if (method === 'bank_transfer' && !slipUrl) {
      return res.status(400).json({
        message:
          'Please upload your bank transfer slip, or select "Send Slip Later on WhatsApp" / "Cash on Delivery".',
      });
    }

    // Re-read authoritative prices from Product collection
    const productIds = items
      .map((i) => i.productId || i.product || i._id)
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    if (productIds.length === 0) {
      return res.status(400).json({ message: 'No valid products found in order.' });
    }

    const dbProducts = await Product.find({ _id: { $in: productIds } }).lean();
    const prodMap = new Map(dbProducts.map((p) => [String(p._id), p]));

    const orderItems = [];
    let totalAmount = 0;

    for (const rawItem of items) {
      const id = String(rawItem.productId || rawItem.product || rawItem._id || '');
      const prod = prodMap.get(id);
      if (!prod) continue;
      const qty = Math.max(1, Math.min(99, parseInt(rawItem.quantity, 10) || 1));
      totalAmount += prod.price * qty;
      orderItems.push({
        product: prod._id,
        name: prod.name,
        slug: prod.slug,
        price: prod.price,
        quantity: qty,
        imageUrl: prod.images?.[0]?.url || '',
      });
    }

    if (orderItems.length === 0) {
      return res.status(400).json({ message: 'Selected products are no longer available.' });
    }

    const orderNumber = await generateOrderNumber();

    const created = await Order.create({
      orderNumber,
      user: req.user._id,
      customer: {
        name,
        phone,
        email: customer.email ? String(customer.email).trim() : req.user.email || '',
        address,
        city: customer.city ? String(customer.city).trim() : '',
        country: customer.country ? String(customer.country).trim() : '',
        notes: customer.notes ? String(customer.notes).trim() : '',
      },
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      paymentMethod: method,
      paymentSlip: {
        url: slipUrl,
        publicId: slipPublicId,
      },
      status: 'pending',
    });

    // Save latest delivery details onto customer's profile for faster future orders
    await User.findByIdAndUpdate(req.user._id, {
      $set: {
        phone,
        address,
        city: customer.city ? String(customer.city).trim() : '',
        country: customer.country ? String(customer.country).trim() : '',
      },
    }).catch(() => {});

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/my (authenticated customer's own order history)
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/track?orderNumber=SA-1001&phone=0787657034 (public guest tracker)
router.get('/track', async (req, res, next) => {
  try {
    const orderNumber = String(req.query.orderNumber || '').trim().toUpperCase();
    const phoneDigits = normalizePhoneDigits(req.query.phone);

    if (!orderNumber || phoneDigits.length < 7) {
      return res.status(400).json({
        message: 'Please enter both your Order Number (e.g., SA-1001) and Phone Number.',
      });
    }

    const order = await Order.findOne({ orderNumber }).lean();
    if (!order || normalizePhoneDigits(order.customer?.phone) !== phoneDigits) {
      return res.status(404).json({
        message: 'No matching order found. Please check your Order Number and Phone Number.',
      });
    }

    res.json({
      orderNumber: order.orderNumber,
      status: order.status,
      paymentMethod: order.paymentMethod,
      totalAmount: order.totalAmount,
      items: order.items,
      customer: {
        name: order.customer.name,
        city: order.customer.city,
        country: order.customer.country,
        address: order.customer.address,
      },
      paymentSlip: order.paymentSlip?.url ? { url: order.paymentSlip.url } : null,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders (admin)
router.get('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { orderNumber: regex },
        { 'customer.name': regex },
        { 'customer.phone': regex },
      ];
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 }).limit(200).lean();
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

// PUT /api/orders/:id (admin)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const allowedStatuses = ['pending', 'verified', 'shipped', 'delivered', 'cancelled'];
    if (req.body.status && allowedStatuses.includes(req.body.status)) {
      order.status = req.body.status;
    }
    if (req.body.adminNote !== undefined) {
      order.adminNote = String(req.body.adminNote).trim();
    }

    await order.save();
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/orders/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const cld = getCloudinary();
    if (cld && order.paymentSlip?.publicId) {
      await cld.uploader
        .destroy(order.paymentSlip.publicId, { resource_type: 'image' })
        .catch(() => {});
    }

    await order.deleteOne();
    res.json({ message: 'Order deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
