const Sale = require('../models/Sale');
const Medicine = require('../models/Medicine');

const createSale = async (req, res) => {
  try {
    const {
      items,
      subTotal,
      totalDiscount,
      totalTax,
      grandTotal,
      paymentMethod,
    } = req.body;

    if (items && items.length === 0) {
      return res.status(400).json({ message: 'No sale items' });
    }

    // Generate Invoice Number
    const count = await Sale.countDocuments();
    const invoiceNumber = `INV-${new Date().getFullYear()}-${(count + 1)
      .toString()
      .padStart(5, '0')}`;

    const sale = new Sale({
      items,
      subTotal,
      totalDiscount,
      totalTax,
      grandTotal,
      paymentMethod,
      soldBy: req.user._id,
      invoiceNumber,
    });

    const createdSale = await sale.save();

    // Deduct stock
    for (const item of items) {
      const medicine = await Medicine.findById(item.medicine);
      if (medicine) {
        medicine.quantity -= item.quantity;
        await medicine.save();
        req.app.get('io').emit('medicine_updated', medicine);
      }
    }

    req.app.get('io').emit('sale_created', createdSale);
    res.status(201).json(createdSale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getSales = async (req, res) => {
  try {
    const sales = await Sale.find({})
      .populate('soldBy', 'name')
      .populate('items.medicine', 'name batchNumber')
      .sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('soldBy', 'name email')
      .populate('items.medicine', 'name batchNumber price');
    if (sale) res.json(sale);
    else res.status(404).json({ message: 'Sale not found' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createSale,
  getSales,
  getSaleById,
};
