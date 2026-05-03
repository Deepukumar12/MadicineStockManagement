const express = require('express');
const router = express.Router();
const {
  getMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
} = require('../controllers/medicineController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(protect, getMedicines)
  .post(protect, authorize('Admin', 'Pharmacist'), createMedicine);

router
  .route('/:id')
  .get(protect, getMedicineById)
  .put(protect, authorize('Admin', 'Pharmacist'), updateMedicine)
  .delete(protect, authorize('Admin', 'Pharmacist'), deleteMedicine);

module.exports = router;
