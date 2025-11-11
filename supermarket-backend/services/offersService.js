const Product = require('../models/Product');
const Offer = require('../models/Offer');
const Setting = require('../models/Setting');

// We'll get io instance from app locals instead of requiring server
function emitOffers(payload) {
  // This will be set by the server when it initializes
  if (global.io) {
    global.io.emit('offer:updated', payload);
  }
}

// ---- Configuration ----
async function getThresholdDays() {
  const s = await Setting.findOne({ key: 'thresholdDays' });
  return s && Number(s.value)
    ? Number(s.value)
    : Number(process.env.NOTIFY_THRESHOLD_DAYS || 30);
}

function computeDiscountPercent(daysToExpiry) {
  if (daysToExpiry <= 7) return 50;
  if (daysToExpiry <= 14) return 30;
  if (daysToExpiry <= 30) return 15;
  return 10;
}

function getOfferExpiry() {
  const offerDays = Number(process.env.OFFER_EXPIRE_DAYS || 7);
  const dt = new Date();
  dt.setDate(dt.getDate() + offerDays);
  return dt;
}

// ---- Combo Offer Helper ----
function createComboName(products) {
  return products.map((p) => p.name).join(' + ');
}

function calculateComboPrice(products) {
  const total = products.reduce((sum, p) => sum + p.price, 0);
  return +(total * 0.7).toFixed(2); // 30% combo discount
}

// ---- Main Offer Generators ----
async function generateOffersDaily() {
  const threshold = await getThresholdDays();
  const now = new Date();
  const thresholdDate = new Date();
  thresholdDate.setDate(now.getDate() + threshold);

  // deactivate old expired offers
  await Offer.updateMany({ expiresAt: { $lt: now } }, { active: false });

  // find products close to expiry
  const products = await Product.find({
    expiryDate: { $lte: thresholdDate },
    stock: { $gt: 0 },
  }).sort({ expiryDate: 1 });

  const createdOffers = [];

  for (const p of products) {
    const exists = await Offer.findOne({ productId: p._id, active: true });
    if (exists) continue;

    const daysToExpiry = Math.ceil((p.expiryDate - now) / (1000 * 60 * 60 * 24));
    const discountPercent = computeDiscountPercent(daysToExpiry);
    const offerPrice = +(p.price * (1 - discountPercent / 100)).toFixed(2);

    const offer = new Offer({
      productId: p._id,
      name: p.name,
      originalPrice: p.price,
      offerPrice,
      discountPercent,
      reason: `Expires in ${daysToExpiry} days`,
      createdAt: new Date(),
      expiresAt: getOfferExpiry(),
      active: true,
      combo: false,
    });

    await offer.save();
    createdOffers.push(offer);
  }

  // ---- Combo Offer Generation ----
  // group by category for logical combos
  const byCategory = {};
  for (const p of products) {
    if (!byCategory[p.category]) byCategory[p.category] = [];
    byCategory[p.category].push(p);
  }

  for (const cat in byCategory) {
    const items = byCategory[cat];
    if (items.length < 2) continue; // need at least 2 to make combo
    const comboExists = await Offer.findOne({ combo: true, active: true, "comboItems.productId": { $in: items.map(i => i._id) } });
    if (comboExists) continue;

    const comboProducts = items.slice(0, 2); // create combo of 2 for simplicity
    const comboName = createComboName(comboProducts);
    const comboPrice = calculateComboPrice(comboProducts);

    const comboOffer = new Offer({
      name: `${comboName} Combo`,
      combo: true,
      comboItems: comboProducts.map((p) => ({
        productId: p._id,
        qty: 1,
      })),
      originalPrice: comboProducts.reduce((sum, p) => sum + p.price, 0),
      offerPrice: comboPrice,
      discountPercent: 30,
      reason: `Combo deal! Both expire soon.`,
      createdAt: new Date(),
      expiresAt: getOfferExpiry(),
      active: true,
    });

    await comboOffer.save();
    createdOffers.push(comboOffer);
  }

  if (createdOffers.length > 0) {
    emitOffers({ type: 'newOffers', offers: createdOffers });
    console.log(`🧾 ${createdOffers.length} new offers created.`);
  } else {
    console.log('ℹ️ No new offers to create today.');
  }

  return createdOffers;
}

// generate offers for single product (when new added)
async function generateOffersForProduct(product) {
  const threshold = await getThresholdDays();
  const now = new Date();
  const thresholdDate = new Date();
  thresholdDate.setDate(now.getDate() + threshold);

  if (product.stock <= 0 || product.expiryDate > thresholdDate) return null;

  const exists = await Offer.findOne({ productId: product._id, active: true });
  if (exists) return exists;

  const daysToExpiry = Math.ceil((product.expiryDate - now) / (1000 * 60 * 60 * 24));
  const discountPercent = computeDiscountPercent(daysToExpiry);
  const offerPrice = +(product.price * (1 - discountPercent / 100)).toFixed(2);

  const offer = new Offer({
    productId: product._id,
    name: product.name,
    originalPrice: product.price,
    offerPrice,
    discountPercent,
    reason: `Expires in ${daysToExpiry} days`,
    expiresAt: getOfferExpiry(),
    active: true,
  });

  await offer.save();
  emitOffers({ type: 'newOffer', offer });
  return offer;
}

module.exports = {
  generateOffersDaily,
  generateOffersForProduct,
  computeDiscountPercent,
};
