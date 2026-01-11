import { Request, Response, NextFunction } from 'express';
import { Customer } from '../../customers/schemas/Customer.js';
import { Job } from '../../jobs/schemas/Job.js';
import { Product } from '../../inventory/schemas/Product.js';
import { JobStatus, ProductStatus } from '../../../config/constants.js';

// Get dashboard statistics
export const getDashboardStats = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Total customers
    const totalCustomers = await Customer.countDocuments();

    // Active jobs (not completed or cancelled)
    const activeJobs = await Job.countDocuments({
      status: { $nin: [JobStatus.COMPLETED, JobStatus.CANCELLED] },
    });

    // Jobs by status
    const jobsByStatus = await Job.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const jobsByStatusMap: Record<string, number> = {
      [JobStatus.RECEIVED]: 0,
      [JobStatus.DIAGNOSING]: 0,
      [JobStatus.REPAIRING]: 0,
      [JobStatus.COMPLETED]: 0,
      [JobStatus.CANCELLED]: 0,
    };

    jobsByStatus.forEach((item) => {
      jobsByStatusMap[item._id] = item.count;
    });

    // Low stock products
    const lowStockProducts = await Product.find({
      status: { $in: [ProductStatus.LOW_STOCK, ProductStatus.OUT_OF_STOCK] },
    })
      .sort({ quantityInStock: 1 })
      .limit(10)
      .select('productName sku quantityInStock status lowStockThreshold');

    // Recent jobs
    const recentJobs = await Job.find()
      .populate('customerId', 'fullName phoneNumber')
      .sort({ createdAt: -1 })
      .limit(10)
      .select('jobId customerId deviceName status createdAt');

    // Total inventory value
    const inventoryValue = await Product.aggregate([
      {
        $project: {
          value: { $multiply: ['$quantityInStock', '$costPrice'] },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$value' },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalCustomers,
          activeJobs,
          totalInventoryValue: inventoryValue[0]?.total || 0,
        },
        jobsByStatus: jobsByStatusMap,
        lowStockProducts,
        recentJobs,
      },
    });
  } catch (error) {
    next(error);
  }
};
