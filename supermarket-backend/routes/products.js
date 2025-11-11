const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const multer = require('multer');
const csv = require('csv-parse');
const fs = require('fs');
const { createLabelPDF, createReceiptPDF } = require('../services/pdfService');
const { broadcastProductUpdate } = require('../utils/socketHelper');
const { generateOffersForProduct } = require('../services/offersService');

const upload = multer({ dest: 'uploads/' });

// GET all (public - no auth required for viewing)
router.get('/', async (req, res) => {
  const list = await Product.find().sort({ expiryDate: 1 });
  res.json(list);
});

// GET one (public - no auth required for viewing)
router.get('/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  res.json(p);
});

// POST create (public for development - PROTECT IN PRODUCTION!)
router.post('/', async (req, res) => {
  try {
    const product = new Product(req.body);
    await product.save();
    broadcastProductUpdate(product);
    // Generate offers for this product if it's near expiry
    await generateOffersForProduct(product);
    res.status(201).json(product);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update (public for development - PROTECT IN PRODUCTION!)
router.put('/:id', async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    broadcastProductUpdate(p);
    res.json(p);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE (no auth for development)
router.delete('/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// CSV import (no auth for development)
router.post('/import/csv', upload.single('file'), async (req, res) => {
  const path = req.file.path;
  const records = [];
  fs.createReadStream(path)
    .pipe(csv({ columns: true, trim: true }))
    .on('data', (row) => records.push(row))
    .on('end', async () => {
      // expected columns: name,category,price,expiryDate,stock,barcode
      const toInsert = records.map(r => ({
        name: r.name,
        category: r.category || 'General',
        price: parseFloat(r.price) || 0,
        expiryDate: new Date(r.expiryDate),
        stock: parseInt(r.stock || '0'),
        barcode: r.barcode || ''
      }));
      await Product.insertMany(toInsert);
      fs.unlinkSync(path);
      
      // Generate offers for newly imported products
      for (const product of toInsert) {
        await generateOffersForProduct(product);
      }
      
      res.json({ imported: toInsert.length });
    })
    .on('error', (err) => res.status(500).json({ error: err.message }));
});

// CSV export (no auth for development)
router.get('/export/csv', async (req, res) => {
  const list = await Product.find().sort({ expiryDate: 1 });
  const header = 'name,category,price,expiryDate,stock,barcode\n';
  const rows = list.map(p => [p.name,p.category,p.price,new Date(p.expiryDate).toISOString().slice(0,10),p.stock,p.barcode].join(',')).join('\n');
  res.setHeader('Content-disposition', 'attachment; filename=products.csv');
  res.setHeader('Content-Type', 'text/csv');
  res.send(header + rows);
});

// barcode lookup (public - for quick scanning)
router.get('/barcode/scan/:code', async (req, res) => {
  const product = await Product.findOne({ barcode: req.params.code });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(product);
});

// label PDF generation (public - for printing labels)
router.get('/label/:id', async (req, res) => {
  const p = await Product.findById(req.params.id);
  if (!p) return res.status(404).send('Not found');
  const stream = createLabelPDF(p);
  res.setHeader('Content-disposition', `attachment; filename=label-${p._id}.pdf`);
  res.setHeader('Content-Type', 'application/pdf');
  stream.pipe(res);
});

// create server-side receipt (no auth for development)
router.post('/receipt', async (req, res) => {
  // expects { items: [{ productId, qty }] }
  const itemsReq = req.body.items || [];
  const itemsDetailed = [];
  for (const it of itemsReq) {
    const p = await Product.findById(it.productId);
    if (!p) continue;
    itemsDetailed.push({ name: p.name, qty: it.qty, price: p.price });
    // reduce stock
    p.stock = Math.max(0, p.stock - it.qty);
    await p.save();
  }
  broadcastProductUpdate({ type: 'sale', items: itemsDetailed });
  const stream = createReceiptPDF(itemsDetailed);
  res.setHeader('Content-disposition', `attachment; filename=receipt-${Date.now()}.pdf`);
  res.setHeader('Content-Type', 'application/pdf');
  stream.pipe(res);
});

module.exports = router;
