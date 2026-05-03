const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    batchNumber: { type: String, required: true, unique: true },
    expiryDate: { type: Date, required: true },
    manufacturingDate: { type: Date, required: true },
    quantity: { type: Number, required: true, default: 0 },
    price: { type: Number, required: true }, // unit price
    discount: { type: Number, default: 0 }, // percentage
    supplierName: { type: String, required: true },
    category: { type: String, required: true },
    rackNumber: { type: String },
    gst: { type: Number, default: 0 }, // percentage
    description: { type: String },
    barcode: { type: String, unique: true },
  },
  { timestamps: true }
);

medicineSchema.virtual('finalPrice').get(function () {
  const basePrice = this.price;
  const discountedPrice = basePrice - (basePrice * this.discount) / 100;
  return discountedPrice + (discountedPrice * this.gst) / 100;
});

medicineSchema.set('toJSON', { virtuals: true });
medicineSchema.set('toObject', { virtuals: true });

const Medicine = mongoose.model('Medicine', medicineSchema);
module.exports = Medicine;
