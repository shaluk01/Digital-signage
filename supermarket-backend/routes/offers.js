const express = require('express');
const router = express.Router();
const Offer = require('../models/Offer');

// get active offers
router.get('/active', async (req, res) => {
  const now = new Date();
  const offers = await Offer.find({ active: true, expiresAt: { $gte: now } }).populate('productId');
  res.json(offers);
});

// admin: deactivate an offer (no auth for development)
router.post('/:id/deactivate', async (req, res) => {
  const o = await Offer.findByIdAndUpdate(req.params.id, { active: false }, { new: true });
  res.json(o);
});

module.exports = router;
