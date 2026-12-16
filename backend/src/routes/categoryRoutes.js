const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { generateUniqueSlug } = require('../utils/slugify');

const router = express.Router();

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ sortOrder: 1, name: 1 }).lean();
    const counts = await Product.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

    const result = categories.map((cat) => ({
      ...cat,
      productCount: countMap[String(cat._id)] || 0,
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/categories (admin)
router.post('/', protect, adminOnly, async (req, res, next) => {
  try {
    const { name, description, imageUrl, sortOrder } = req.body;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: 'Category name is required' });
    }

    const slug = await generateUniqueSlug(Category, name);
    const category = await Category.create({
      name: String(name).trim(),
      slug,
      description: description ? String(description).trim() : '',
      imageUrl: imageUrl ? String(imageUrl).trim() : '',
      sortOrder: Number.isFinite(Number(sortOrder)) ? Number(sortOrder) : 0,
    });

    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Category already exists' });
    }
    next(err);
  }
});

// PUT /api/categories/:id (admin)
router.put('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const { name, description, imageUrl, sortOrder } = req.body;
    if (name !== undefined && String(name).trim()) {
      category.name = String(name).trim();
      category.slug = await generateUniqueSlug(Category, category.name, category._id);
    }
    if (description !== undefined) category.description = String(description).trim();
    if (imageUrl !== undefined) category.imageUrl = String(imageUrl).trim();
    if (sortOrder !== undefined && Number.isFinite(Number(sortOrder))) {
      category.sortOrder = Number(sortOrder);
    }

    await category.save();
    res.json(category);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Category name already exists' });
    }
    next(err);
  }
});

// DELETE /api/categories/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res, next) => {
  try {
    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0) {
      return res.status(400).json({
        message: `Cannot delete category with ${productCount} product(s). Reassign or delete those products first.`,
      });
    }

    const deleted = await Category.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
