import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';
import { JobStatus, ProductStatus } from '../config/constants.js';

// Validation middleware
export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          message: 'Validation error',
          errors: error.errors.map((err) => ({
            path: err.path.join('.'),
            message: err.message,
          })),
        });
      }
      next(error);
    }
  };
};

// Auth schemas
export const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// Customer schemas
export const createCustomerSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').max(100),
  phoneNumber: z.string().min(1, 'Phone number is required').regex(/^[\d\s\-\+\(\)]+$/),
  email: z.string().email('Invalid email format').optional().or(z.literal('')),
  address: z.string().min(1, 'Address is required').max(500),
  notes: z.string().max(1000).optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();

// Product schemas
export const createProductSchema = z.object({
  productName: z.string().min(1, 'Product name is required').max(200),
  category: z.string().min(1, 'Category is required').max(100),
  sku: z.string().min(1, 'SKU is required').max(50).toUpperCase(),
  quantityInStock: z.number().int().min(0, 'Quantity must be non-negative'),
  costPrice: z.number().min(0, 'Cost price must be non-negative'),
  sellingPrice: z.number().min(0, 'Selling price must be non-negative'),
  supplier: z.string().min(1, 'Supplier is required').max(200),
  lowStockThreshold: z.number().int().min(0, 'Low stock threshold must be non-negative'),
});

export const updateProductSchema = createProductSchema.partial();

// Job schemas
export const partUsedSchema = z.object({
  productId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid product ID'),
  productName: z.string().min(1),
  quantity: z.number().int().min(1),
  unitPrice: z.number().min(0),
});

export const createJobSchema = z.object({
  customerId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid customer ID'),
  deviceName: z.string().min(1, 'Device name is required').max(200),
  problemDescription: z.string().min(1, 'Problem description is required').max(1000),
  assignedTechnician: z.string().min(1, 'Technician name is required').max(100),
  status: z.nativeEnum(JobStatus).optional(),
  partsUsed: z.array(partUsedSchema).optional(),
  notes: z.string().max(1000).optional(),
});

export const updateJobSchema = z.object({
  customerId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  deviceName: z.string().min(1).max(200).optional(),
  problemDescription: z.string().min(1).max(1000).optional(),
  assignedTechnician: z.string().min(1).max(100).optional(),
  status: z.nativeEnum(JobStatus).optional(),
  partsUsed: z.array(partUsedSchema).optional(),
  notes: z.string().max(1000).optional(),
});
