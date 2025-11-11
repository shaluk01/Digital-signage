const express = require('express');
const router = express.Router();
const Setting = require('../models/Setting');

// GET all settings (public for reading)
router.get('/', async (req, res) => {
  try {
    const settings = await Setting.find();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single setting by key (public)
router.get('/:key', async (req, res) => {
  try {
    const setting = await Setting.findOne({ key: req.params.key });
    if (!setting) {
      return res.status(404).json({ error: 'Setting not found' });
    }
    res.json(setting);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST/PUT update setting (no auth for development)
router.post('/', async (req, res) => {
  try {
    const { key, value, description } = req.body;
    
    let setting = await Setting.findOne({ key });
    if (setting) {
      setting.value = value;
      if (description) setting.description = description;
      await setting.save();
    } else {
      setting = new Setting({ key, value, description });
      await setting.save();
    }
    
    res.json(setting);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE setting (no auth for development)
router.delete('/:key', async (req, res) => {
  try {
    await Setting.deleteOne({ key: req.params.key });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
