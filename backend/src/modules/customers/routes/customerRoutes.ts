import express from 'express';
import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getCustomerRepairs,
} from '../controllers/customerController.js';
import { validate, createCustomerSchema, updateCustomerSchema } from '../../../utils/validation.js';
import { authenticate, authorize } from '../../../middlewares/auth.js';
import { UserRole } from '../../../config/constants.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all customers
router.get('/', getCustomers);

// Get single customer
router.get('/:id', getCustomer);

// Get customer repair history
router.get('/:id/repairs', getCustomerRepairs);

// Create customer (admin only)
router.post('/', authorize(UserRole.ADMIN), validate(createCustomerSchema), createCustomer);

// Update customer (admin only)
router.put('/:id', authorize(UserRole.ADMIN), validate(updateCustomerSchema), updateCustomer);

// Delete customer (admin only)
router.delete('/:id', authorize(UserRole.ADMIN), deleteCustomer);

export default router;
