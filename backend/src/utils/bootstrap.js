const User = require('../models/User');
const SiteSettings = require('../models/SiteSettings');
const Category = require('../models/Category');
const Product = require('../models/Product');

/**
 * Ensures an admin user and default SPARK AIR site settings exist in MongoDB.
 * Safe to run multiple times (idempotent).
 */
async function ensureAdminAndSettings() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    const email = (process.env.ADMIN_EMAIL || 'admin@sparkair.com').toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD || 'SparkAir@2026';
    const name = process.env.ADMIN_NAME || 'Spark Air Admin';
    const passwordHash = await User.hashPassword(password);
    await User.create({ name, email, passwordHash, role: 'admin' });
  }

  let settings = await SiteSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await SiteSettings.create({
      key: 'default',
      brandName: 'SPARK AIR',
      tagline: 'Premium Inflatable Camping Brand • Luxury Air Tents & Outdoor Living',
      currencySymbol: '$',
      whatsappNumber: '94787657034',
      displayPhone: '078 765 7034',
    });
  }
  return settings;
}

/**
 * Seeds initial categories and sample SPARK AIR products if database has no categories/products.
 */
async function seedSampleCatalog() {
  const existingCategories = await Category.countDocuments();
  const existingProducts = await Product.countDocuments();

  if (existingCategories > 0 || existingProducts > 0) {
    return { seeded: false, message: 'Catalog already has data' };
  }

  const categories = await Category.insertMany([
    {
      name: 'Inflatable Air Tents',
      slug: 'inflatable-air-tents',
      description: 'Heavy-duty air-beam camping and glamping tents that inflate in minutes.',
      imageUrl:
        'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80',
      sortOrder: 1,
    },
    {
      name: 'Inflatable Sofas & Couches',
      slug: 'inflatable-sofas-couches',
      description: 'Rugged outdoor & indoor air sofas built with puncture-resistant PVC & Oxford cloth.',
      imageUrl:
        'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=900&q=80',
      sortOrder: 2,
    },
    {
      name: 'Air Mattresses & Beds',
      slug: 'air-mattresses-beds',
      description: 'High-strength inflatable sleeping pads and double-height camp mattresses.',
      imageUrl:
        'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=900&q=80',
      sortOrder: 3,
    },
    {
      name: 'Pumps & Accessories',
      slug: 'pumps-accessories',
      description: 'Dual-action hand pumps, 12V electric air pumps, groundsheets, and storm pegs.',
      imageUrl:
        'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=900&q=80',
      sortOrder: 4,
    },
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c._id]));

  await Product.insertMany([
    {
      name: 'SPARK AIR Villa 6.3 Glamping Air Tent',
      slug: 'spark-air-villa-63-glamping-air-tent',
      category: catMap['inflatable-air-tents'],
      price: 690,
      compareAtPrice: 780,
      badge: 'Best Seller',
      isFeatured: true,
      inStock: true,
      shortDescription:
        'Spacious 4–6 person house-style inflatable cotton-canvas air tent with panoramic mesh windows.',
      description:
        'Built for effortless luxury camping. The SPARK AIR Villa 6.3 sets up in under 5 minutes with a single inflation valve and reinforced TPU air beams. Features waterproof 3000mm Oxford & TC cotton blend fabric, panoramic skylight, bug-proof mesh doors, and stove jack compatibility.',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=80',
        },
        {
          url: 'https://images.unsplash.com/photo-1537905569824-f89f14cceb68?auto=format&fit=crop&w=1200&q=80',
        },
      ],
      specs: [
        { label: 'Capacity', value: '4 – 6 Persons' },
        { label: 'Setup Time', value: '5 Minutes (Single Pump Valve)' },
        { label: 'Dimensions', value: '300 x 210 x 200 cm' },
        { label: 'Waterproof Rating', value: 'PU 3000mm+ Heavy Rainproof' },
        { label: 'Air Beam Material', value: 'Reinforced 16cm TPU Columns' },
        { label: 'Included', value: 'Hand Pump, Carry Bag, Guy Ropes & Pegs' },
      ],
    },
    {
      name: 'SPARK AIR Stealth Black Panoramic Air Tent',
      slug: 'spark-air-stealth-black-panoramic-air-tent',
      category: catMap['inflatable-air-tents'],
      price: 840,
      compareAtPrice: 920,
      badge: 'New Arrival',
      isFeatured: true,
      inStock: true,
      shortDescription:
        'All-weather blackout inflatable cabin tent with 360-degree ventilation and UV50+ protection.',
      description:
        'Designed for extreme weather stability and sleek aesthetics. The Stealth Black Air Tent resists heavy coastal winds thanks to its cross-braced air frame and heavy-duty PVC floor.',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1200&q=80',
        },
        {
          url: 'https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=1200&q=80',
        },
      ],
      specs: [
        { label: 'Capacity', value: '6 – 8 Persons' },
        { label: 'Setup Time', value: '6 Minutes' },
        { label: 'Dimensions', value: '400 x 300 x 215 cm' },
        { label: 'Fabric', value: '420D Ripstop Blackout Oxford' },
        { label: 'Weight', value: '24 kg' },
      ],
    },
    {
      name: 'SPARK AIR Khaki Expedition Air Tent',
      slug: 'spark-air-khaki-expedition-air-tent',
      category: catMap['inflatable-air-tents'],
      price: 540,
      compareAtPrice: null,
      badge: 'Popular',
      isFeatured: true,
      inStock: true,
      shortDescription:
        'Compact 2–4 person desert-khaki inflatable tent with built-in front awning.',
      description:
        'Ideal for weekend road trips, beach camping, and forest trails. Lightweight to carry in any SUV trunk while offering standing headroom inside.',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=1200&q=80',
        },
      ],
      specs: [
        { label: 'Capacity', value: '2 – 4 Persons' },
        { label: 'Setup Time', value: '3 – 4 Minutes' },
        { label: 'Dimensions', value: '260 x 220 x 185 cm' },
        { label: 'Waterproof Rating', value: 'PU 3000mm' },
      ],
    },
    {
      name: 'SPARK AIR Modular 3-Seater Inflatable Sofa',
      slug: 'spark-air-modular-3-seater-inflatable-sofa',
      category: catMap['inflatable-sofas-couches'],
      price: 215,
      compareAtPrice: 250,
      badge: 'Heavy Duty',
      isFeatured: true,
      inStock: true,
      shortDescription:
        'Olive-green rugged inflatable lounge sofa with cup holders and removable washable cover.',
      description:
        'Turn your tent interior or campsite into a living room. Engineered with drop-stitch high-pressure chambers that hold up to 350 kg without sagging.',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=1200&q=80',
        },
      ],
      specs: [
        { label: 'Seating Capacity', value: '3 Adults (Max 350 kg)' },
        { label: 'Outer Cover', value: '600D Abrasion-Resistant Oxford' },
        { label: 'Dimensions', value: '195 x 85 x 78 cm' },
        { label: 'Pack Size', value: '45 x 32 x 22 cm' },
      ],
    },
    {
      name: 'SPARK AIR Ultra-Strong Drop-Stitch Air Mattress',
      slug: 'spark-air-ultra-strong-drop-stitch-air-mattress',
      category: catMap['air-mattresses-beds'],
      price: 165,
      compareAtPrice: 195,
      badge: 'Tested Tough',
      isFeatured: false,
      inStock: true,
      shortDescription:
        'High-pressure 20cm thick inflatable camp bed tested to hold multiple adults standing.',
      description:
        'Built using paddleboard-grade drop-stitch technology so it never dips in the middle. Firm, flat, and insulated against cold ground.',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1496545672447-f699b503d270?auto=format&fit=crop&w=1200&q=80',
        },
      ],
      specs: [
        { label: 'Size', value: 'Queen (200 x 150 x 20 cm)' },
        { label: 'Load Rating', value: 'Up to 400 kg' },
        { label: 'Inflation Time', value: '2 Minutes' },
      ],
    },
    {
      name: 'SPARK AIR 12V Digital High-Pressure Air Pump',
      slug: 'spark-air-12v-digital-high-pressure-air-pump',
      category: catMap['pumps-accessories'],
      price: 68,
      compareAtPrice: null,
      badge: 'Essential',
      isFeatured: false,
      inStock: true,
      shortDescription:
        'Smart auto-stop car 12V electric pump (up to 20 PSI) compatible with all SPARK AIR tents & sofas.',
      description:
        'Set your target PSI on the LCD screen and let the pump handle inflation automatically. Includes 6 universal valve nozzles for tents, sofas, and SUP boards.',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1445308394109-4ec2920981b1?auto=format&fit=crop&w=1200&q=80',
        },
      ],
      specs: [
        { label: 'Power Source', value: '12V Car Cigarette Lighter' },
        { label: 'Max Pressure', value: '20 PSI (Auto Shut-Off)' },
        { label: 'Nozzles Included', value: '6 Universal Adapters' },
      ],
    },
  ]);

  return { seeded: true, message: 'Sample SPARK AIR catalog seeded' };
}

module.exports = {
  ensureAdminAndSettings,
  seedSampleCatalog,
};
