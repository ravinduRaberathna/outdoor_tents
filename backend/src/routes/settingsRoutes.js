const express = require('express');
const SiteSettings = require('../models/SiteSettings');
const { protect, adminOnly } = require('../middleware/auth');
const { ensureAdminAndSettings, seedSampleCatalog } = require('../utils/bootstrap');

const router = express.Router();

// GET /api/settings
router.get('/', async (req, res, next) => {
  try {
    const settings = await ensureAdminAndSettings();
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

// PUT /api/settings (admin)
router.put('/', protect, adminOnly, async (req, res, next) => {
  try {
    const settings = await ensureAdminAndSettings();
    const allowedFields = [
      'brandName',
      'tagline',
      'currencySymbol',
      'whatsappNumber',
      'displayPhone',
      'email',
      'address',
      'heroTitle',
      'heroSubtitle',
      'heroImageUrl',
      'heroVideoUrl',
      'aboutText',
      'facebookUrl',
      'instagramUrl',
      'tiktokUrl',
      'bankName',
      'bankAccountName',
      'bankAccountNumber',
      'bankBranch',
      'bankInstructions',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        settings[field] = String(req.body[field]).trim();
      }
    }

    await settings.save();
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

// POST /api/settings/seed-sample (admin) - one-click sample catalog loader if empty
router.post('/seed-sample', protect, adminOnly, async (req, res, next) => {
  try {
    const result = await seedSampleCatalog();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
