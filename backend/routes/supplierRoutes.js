const express = require('express');
const router = express.Router();
const {
  getSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/supplierController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(protect, getSuppliers)
  .post(protect, authorize('Admin'), createSupplier);

router
  .route('/:id')
  .get(protect, getSupplierById)
  .put(protect, authorize('Admin'), updateSupplier)
  .delete(protect, authorize('Admin'), deleteSupplier);

module.exports = router;
