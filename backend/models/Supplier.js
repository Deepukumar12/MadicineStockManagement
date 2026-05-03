const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema(
  {
    supplierName: { type: String, required: true },
    companyName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: { type: String, required: true },
    address: { type: String, required: true },
    gstNumber: { type: String, required: true },
  },
  { timestamps: true }
);

const Supplier = mongoose.model('Supplier', supplierSchema);
module.exports = Supplier;
