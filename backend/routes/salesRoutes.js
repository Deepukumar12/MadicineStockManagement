const express = require('express');
const router = express.Router();
const {
  createSale,
  getSales,
  getSaleById,
} = require('../controllers/salesController');
const { protect, authorize } = require('../middleware/authMiddleware');

router
  .route('/')
  .get(protect, getSales)
  .post(protect, authorize('Admin', 'Pharmacist'), createSale);

router.route('/:id').get(protect, getSaleById);

module.exports = router;
