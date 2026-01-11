import mongoose, { Document, Schema } from 'mongoose';
import { ProductStatus } from '../../../config/constants.js';

export interface IProduct extends Document {
  productName: string;
  category: string;
  sku: string;
  quantityInStock: number;
  costPrice: number;
  sellingPrice: number;
  supplier: string;
  lowStockThreshold: number;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      maxlength: 50,
    },
    quantityInStock: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    costPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    sellingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    supplier: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    lowStockThreshold: {
      type: Number,
      required: true,
      min: 0,
      default: 5,
    },
    status: {
      type: String,
      enum: Object.values(ProductStatus),
      default: ProductStatus.OUT_OF_STOCK,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster search
ProductSchema.index({ sku: 1 });
ProductSchema.index({ category: 1 });
ProductSchema.index({ productName: 'text', category: 'text' });
ProductSchema.index({ status: 1 });

// Pre-save hook to automatically update status based on quantity
ProductSchema.pre('save', function (next) {
  if (this.quantityInStock === 0) {
    this.status = ProductStatus.OUT_OF_STOCK;
  } else if (this.quantityInStock <= this.lowStockThreshold) {
    this.status = ProductStatus.LOW_STOCK;
  } else {
    this.status = ProductStatus.IN_STOCK;
  }
  next();
});

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
