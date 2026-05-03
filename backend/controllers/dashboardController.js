const Medicine = require('../models/Medicine');
const Supplier = require('../models/Supplier');
const Sale = require('../models/Sale');

const getDashboardStats = async (req, res) => {
  try {
    const totalMedicines = await Medicine.countDocuments();
    const lowStock = await Medicine.countDocuments({ quantity: { $lte: 10 } });
    const expiredMedicines = await Medicine.countDocuments({
      expiryDate: { $lte: new Date() },
    });
    const totalSuppliers = await Supplier.countDocuments();

    // Today's Sales
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todaySales = await Sale.aggregate([
      { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } },
    ]);

    // Monthly Revenue
    const startOfMonth = new Date(startOfDay.getFullYear(), startOfDay.getMonth(), 1);
    const monthlySales = await Sale.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$grandTotal' } } },
    ]);

    res.json({
      totalMedicines,
      lowStock,
      expiredMedicines,
      totalSuppliers,
      todaySales: todaySales.length > 0 ? todaySales[0].total : 0,
      monthlyRevenue: monthlySales.length > 0 ? monthlySales[0].total : 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardStats };
