const express = require('express');
const { protect, adminOnly } = require('../middleware/auth');
const { getCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const router = express.Router();

// Simple in-memory rate limiter for public slip upload signatures
const slipLimiter = new Map();
function checkSlipRateLimit(ip) {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const maxRequests = 20;
  const entry = slipLimiter.get(ip) || [];
  const recent = entry.filter((ts) => now - ts < windowMs);
  if (recent.length >= maxRequests) {
    return false;
  }
  recent.push(now);
  slipLimiter.set(ip, recent);
  return true;
}

// GET /api/upload/public-status
router.get('/public-status', (req, res) => {
  res.json({
    cloudinaryConfigured: isCloudinaryConfigured(),
  });
});

// POST /api/upload/slip-signature (authenticated customer payment slip upload)
router.post('/slip-signature', protect, (req, res) => {
  const clientIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || 'unknown';
  if (!checkSlipRateLimit(clientIp)) {
    return res.status(429).json({
      message: 'Too many upload attempts. Please wait a few minutes and try again.',
    });
  }

  const cld = getCloudinary();
  if (!cld) {
    return res.status(400).json({
      message:
        'Cloud image upload is not configured yet. Please paste a slip image URL or choose "Send Slip on WhatsApp".',
    });
  }

  const folder = 'spark-air/slips';
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cld.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET
  );

  res.json({
    timestamp,
    signature,
    folder,
    resourceType: 'image',
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
});

// GET /api/upload/status (admin)
router.get('/status', protect, adminOnly, (req, res) => {
  res.json({
    cloudinaryConfigured: isCloudinaryConfigured(),
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || null,
  });
});

// POST /api/upload/signature (admin)
// Generates signed upload credentials so the browser uploads directly to Cloudinary
// (supports large HD videos & images, bypassing Vercel's 4.5MB serverless body limit).
router.post('/signature', protect, adminOnly, (req, res) => {
  const cld = getCloudinary();
  if (!cld) {
    return res.status(400).json({
      message:
        'Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to backend environment variables, or paste a direct image/video URL.',
    });
  }

  const resourceType = req.body.resourceType === 'video' ? 'video' : 'image';
  const folder =
    resourceType === 'video' ? 'spark-air/videos' : 'spark-air/products';
  const timestamp = Math.round(Date.now() / 1000);

  const paramsToSign = {
    timestamp,
    folder,
  };

  const signature = cld.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  );

  res.json({
    timestamp,
    signature,
    folder,
    resourceType,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
});

// POST /api/upload/destroy (admin)
router.post('/destroy', protect, adminOnly, async (req, res, next) => {
  try {
    const { publicId, resourceType = 'image' } = req.body;
    if (!publicId) {
      return res.status(400).json({ message: 'publicId is required' });
    }

    const cld = getCloudinary();
    if (!cld) {
      return res.json({ result: 'skipped' });
    }

    const result = await cld.uploader.destroy(publicId, {
      resource_type: resourceType === 'video' ? 'video' : 'image',
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
