import express from 'express';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
} from '../controllers/productController.js';
import { validate, createProductSchema, updateProductSchema } from '../../../utils/validation.js';
import { authenticate, authorize } from '../../../middlewares/auth.js';
import { UserRole } from '../../../config/constants.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all products
router.get('/', getProducts);

// Get low stock products
router.get('/low-stock', getLowStockProducts);

// Get single product
router.get('/:id', getProduct);

// Create product (admin only)
router.post('/', authorize(UserRole.ADMIN), validate(createProductSchema), createProduct);

// Update product (admin only)
router.put('/:id', authorize(UserRole.ADMIN), validate(updateProductSchema), updateProduct);

// Delete product (admin only)
router.delete('/:id', authorize(UserRole.ADMIN), deleteProduct);

export default router;
