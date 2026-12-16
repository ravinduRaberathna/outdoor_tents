const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    brandName: {
      type: String,
      default: 'SPARK AIR',
      trim: true,
    },
    tagline: {
      type: String,
      default: 'Premium Inflatable Camping Brand • Luxury Air Tents & Outdoor Living',
      trim: true,
    },
    currencySymbol: {
      type: String,
      default: '$',
      trim: true,
    },
    whatsappNumber: {
      type: String,
      default: '94787657034',
      trim: true,
    },
    displayPhone: {
      type: String,
      default: '078 765 7034',
      trim: true,
    },
    email: {
      type: String,
      default: 'sales@sparkair.com',
      trim: true,
    },
    address: {
      type: String,
      default: 'Worldwide Shipping • Outdoor & Glamping Supply',
      trim: true,
    },
    heroTitle: {
      type: String,
      default: 'Comfort. Strength. Anywhere.',
      trim: true,
    },
    heroSubtitle: {
      type: String,
      default:
        'Set up camp in minutes with heavy-duty inflatable air tents, air sofas, and outdoor living gear engineered for every terrain.',
      trim: true,
    },
    heroImageUrl: {
      type: String,
      default:
        'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1600&q=80',
      trim: true,
    },
    heroVideoUrl: {
      type: String,
      default: '/videos/spark_air_hero.mp4',
      trim: true,
    },
    aboutText: {
      type: String,
      default:
        'SPARK AIR brings next-generation inflatable air-beam tents and outdoor furniture designed for campers, glamping resorts, and overland adventurers. No tangled metal poles — just pump, lock, and relax.',
      trim: true,
    },
    facebookUrl: {
      type: String,
      default: '',
      trim: true,
    },
    instagramUrl: {
      type: String,
      default: '',
      trim: true,
    },
    tiktokUrl: {
      type: String,
      default: '',
      trim: true,
    },
    bankName: {
      type: String,
      default: 'Wise Business / Chase Bank (USD)',
      trim: true,
    },
    bankAccountName: {
      type: String,
      default: 'SPARK AIR Outdoor LLC',
      trim: true,
    },
    bankAccountNumber: {
      type: String,
      default: '4092817365',
      trim: true,
    },
    bankBranch: {
      type: String,
      default: 'SWIFT: CHASUS33 • Routing: 021000021',
      trim: true,
    },
    bankInstructions: {
      type: String,
      default:
        'Transfer the total order amount in USD and upload a screenshot or photo of your bank/wire transfer receipt.',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports =
  mongoose.models.SiteSettings || mongoose.model('SiteSettings', siteSettingsSchema);
