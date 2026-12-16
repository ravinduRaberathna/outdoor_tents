const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const { protect, adminOnly } = require('../middleware/auth');
const { generateUniqueSlug } = require('../utils/slugify');
const { getCloudinary } = require('../config/cloudinary');

const router = express.Router();

// GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const {
      category,
      search,
      featured,
      inStock,
      hasVideo,
      minPrice,
      maxPrice,
      sort = 'newest',
      page = 1,
      limit = 24,
    } = req.query;

    const filter = {};

    if (category && category !== 'all') {
      if (mongoose.Types.ObjectId.isValid(category)) {
        filter.category = category;
      } else {
        const catDoc = await Category.findOne({ slug: String(category).toLowerCase() }).select('_id');
        if (catDoc) {
          filter.category = catDoc._id;
        } else {
          return res.json({ items: [], total: 0, page: 1, pages: 1 });
        }
      }
    }

    if (featured === 'true') filter.isFeatured = true;
    if (inStock === 'true') filter.inStock = true;
    if (inStock === 'false') filter.inStock = false;
    if (hasVideo === 'true') filter['video.url'] = { $exists: true, $ne: '' };

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
      if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { shortDescription: regex }, { description: regex }];
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1, createdAt: -1 };
    else if (sort === 'price_desc') sortObj = { price: -1, createdAt: -1 };
    else if (sort === 'featured') sortObj = { isFeatured: -1, createdAt: -1 };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));
    const skip = (pageNum - 1) * limitNum;

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category', 'name slug')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Product.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:idOrSlug
router.get('/:idOrSlug', async (req, res, next) => {
  try {
    const param = req.params.idOrSlug;
    const query = mongoose.Types.ObjectId.isValid(param) ? { _id: param } : { slug: param };
    const product = await Product.findOne(query).populate('category', 'name slug').lean();

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    next(err);
  }
});

function sanitizeProductPayload(body) {
  const images = Array.isArray(body.images)
    ? body.images
        .filter((img) => img && img.url && String(img.url).trim())
        .map((img) => ({
          url: String(img.url).trim(),
          publicId: img.publicId ? String(img.publicId).trim() : '',
        }))
    : [];

  let video = null;
  if (body.video && body.video.url && String(body.video.url).trim()) {
    video = {
      url: String(body.video.url).trim(),
      publicId: body.video.publicId ? String(body.video.publicId).trim() : '',
    };
  }

  const specs = Array.isArray(body.specs)
    ? body.specs
        .filter((s) => s && s.label && s.value && String(s.label).trim() && String(s.value).trim())
        .map((s) => ({
          label: String(s.label).trim(),
          value: String(s.value).trim(),
        }))
    : [];

  return {
    name: body.name ? String(body.name).trim() : '',
    category:
      typeof body.category === 'object' && body.category?._id
        ? body.category._id
        : body.category,
    price: Number(body.price),
    compareAtPrice:
      body.compareAtPrice !== undefined &&
      body.compareAtPrice !== null &&
      body.compareAtPrice !== ''
        ? Number(body.compareAtPrice)
        : null,
    shortDescription: body.shortDescription ? String(body.shortDescription).trim() : '',
    description: body.description ? String(body.description).trim() : '',
    images,
    video,
    specs,
    inStock: body.inStock !== undefined ? Boolean(body.inStock) : true,
    isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : false,
    badge: body.badge ? String(body.badge).trim() : '',
  };
}

// POST /api/products (admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const data = sanitizeProductPayload(req.body);
    if (!data.name) {
      return res.status(400).json({ message: 'Product name is required' });
    }
    if (!data.category) {
      return res.status(400).json({ message: 'Category is required' });
    }
    if (!Number.isFinite(data.price) || data.price < 0) {
      return res.status(400).json({ message: 'Valid price is required' });
    }

    const slug = await generateUniqueSlug(Product, data.name);
    const created = await Product.create({ ...data, slug });
    const populated = await created.populate('category', 'name slug');
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id (admin)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const data = sanitizeProductPayload(req.body);
    if (!data.name) {
      return res.status(400).json({ message: 'Product name is required' });
    }
    if (!data.category || !mongoose.Types.ObjectId.isValid(data.category)) {
      return res.status(400).json({ message: 'Valid category is required' });
    }
    if (!Number.isFinite(data.price) || data.price < 0) {
      return res.status(400).json({ message: 'Valid price is required' });
    }

    if (data.name !== product.name) {
      product.slug = await generateUniqueSlug(Product, data.name, product._id);
    }

    Object.assign(product, data);
    await product.save();
    const populated = await product.populate('category', 'name slug');
    res.json(populated);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Best-effort cleanup of Cloudinary assets
    const cld = getCloudinary();
    if (cld) {
      const tasks = [];
      for (const img of product.images || []) {
        if (img.publicId) {
          tasks.push(cld.uploader.destroy(img.publicId, { resource_type: 'image' }).catch(() => {}));
        }
      }
      if (product.video && product.video.publicId) {
        tasks.push(
          cld.uploader.destroy(product.video.publicId, { resource_type: 'video' }).catch(() => {})
        );
      }
      await Promise.all(tasks);
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
