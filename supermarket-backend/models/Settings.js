const mongoose = require('mongoose');
const SettingSchema = new mongoose.Schema({
  key: { type: String, unique: true },
  value: { type: mongoose.Schema.Types.Mixed }
});
module.exports = mongoose.model('Setting', SettingSchema);
