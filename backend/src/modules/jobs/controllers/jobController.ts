import { Request, Response, NextFunction } from 'express';
import { Job } from '../schemas/Job.js';
import { Product } from '../../inventory/schemas/Product.js';
import { AppError } from '../../../utils/errors.js';
import { JobStatus } from '../../../config/constants.js';
import mongoose from 'mongoose';

// Get all jobs with filters
export const getJobs = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { customerId, status, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const skip = (pageNum - 1) * limitNum;

    let query: any = {};

    if (customerId) {
      query.customerId = customerId;
    }

    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
      .populate('customerId', 'fullName phoneNumber email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      data: {
        jobs,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get single job
export const getJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const job = await Job.findById(id).populate('customerId', 'fullName phoneNumber email address');
    if (!job) {
      throw new AppError(404, 'Job not found');
    }

    res.json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// Create job
export const createJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const jobData = req.body;

    // Verify customer exists
    const { Customer } = await import('../../customers/schemas/Customer.js');
    const customer = await Customer.findById(jobData.customerId);
    if (!customer) {
      throw new AppError(404, 'Customer not found');
    }

    const job = new Job(jobData);
    await job.save();

    const populatedJob = await Job.findById(job._id).populate(
      'customerId',
      'fullName phoneNumber email'
    );

    res.status(201).json({
      success: true,
      data: populatedJob,
    });
  } catch (error) {
    next(error);
  }
};

// Update job
export const updateJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      const job = await Job.findById(id).session(session);
      if (!job) {
        throw new AppError(404, 'Job not found');
      }

      // If parts are being used, deduct from inventory
      if (updateData.partsUsed && Array.isArray(updateData.partsUsed)) {
        for (const part of updateData.partsUsed) {
          const product = await Product.findById(part.productId).session(session);
          if (!product) {
            throw new AppError(404, `Product ${part.productId} not found`);
          }

          // Calculate quantity to deduct (only if this is a new part usage)
          const existingPart = job.partsUsed.find(
            (p) => p.productId.toString() === part.productId.toString()
          );
          const existingQuantity = existingPart ? existingPart.quantity : 0;
          const quantityToDeduct = part.quantity - existingQuantity;

          if (quantityToDeduct > 0) {
            if (product.quantityInStock < quantityToDeduct) {
              throw new AppError(400, `Insufficient stock for ${product.productName}`);
            }

            product.quantityInStock -= quantityToDeduct;
            await product.save({ session });
          }
        }
      }

      // Update job
      Object.assign(job, updateData);
      await job.save({ session });

      await session.commitTransaction();

      const updatedJob = await Job.findById(id).populate('customerId', 'fullName phoneNumber email');

      res.json({
        success: true,
        data: updatedJob,
      });
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  } catch (error) {
    next(error);
  }
};

// Delete job
export const deleteJob = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const job = await Job.findByIdAndDelete(id);
    if (!job) {
      throw new AppError(404, 'Job not found');
    }

    res.json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Update job status
export const updateJobStatus = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!Object.values(JobStatus).includes(status)) {
      throw new AppError(400, 'Invalid job status');
    }

    const job = await Job.findByIdAndUpdate(
      id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).populate('customerId', 'fullName phoneNumber email');

    if (!job) {
      throw new AppError(404, 'Job not found');
    }

    res.json({
      success: true,
      data: job,
    });
  } catch (error) {
    next(error);
  }
};
