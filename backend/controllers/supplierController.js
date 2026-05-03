const Supplier = require('../models/Supplier');

const getSuppliers = async (req, res) => {
  try {
    const keyword = req.query.keyword
      ? {
          $or: [
            { supplierName: { $regex: req.query.keyword, $options: 'i' } },
            { companyName: { $regex: req.query.keyword, $options: 'i' } },
          ],
        }
      : {};

    const suppliers = await Supplier.find({ ...keyword }).sort({ createdAt: -1 });
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSupplierById = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (supplier) res.json(supplier);
    else res.status(404).json({ message: 'Supplier not found' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createSupplier = async (req, res) => {
  try {
    const supplier = new Supplier(req.body);
    const createdSupplier = await supplier.save();
    req.app.get('io').emit('supplier_updated', createdSupplier);
    res.status(201).json(createdSupplier);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (supplier) {
      Object.assign(supplier, req.body);
      const updatedSupplier = await supplier.save();
      req.app.get('io').emit('supplier_updated', updatedSupplier);
      res.json(updatedSupplier);
    } else {
      res.status(404).json({ message: 'Supplier not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findById(req.params.id);
    if (supplier) {
      await supplier.deleteOne();
      req.app.get('io').emit('supplier_deleted', req.params.id);
      res.json({ message: 'Supplier removed' });
    } else {
      res.status(404).json({ message: 'Supplier not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
};
