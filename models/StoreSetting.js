const mongoose = require("mongoose");

const storeSettingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true }
});

module.exports = mongoose.models.StoreSetting || mongoose.model("StoreSetting", storeSettingSchema);
