import express from 'express';
import {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  updateJobStatus,
} from '../controllers/jobController.js';
import { validate, createJobSchema, updateJobSchema } from '../../../utils/validation.js';
import { authenticate, authorize } from '../../../middlewares/auth.js';
import { UserRole } from '../../../config/constants.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all jobs
router.get('/', getJobs);

// Get single job
router.get('/:id', getJob);

// Create job (admin only)
router.post('/', authorize(UserRole.ADMIN), validate(createJobSchema), createJob);

// Update job (admin only)
router.put('/:id', authorize(UserRole.ADMIN), validate(updateJobSchema), updateJob);

// Update job status
router.patch('/:id/status', authorize(UserRole.ADMIN), updateJobStatus);

// Delete job (admin only)
router.delete('/:id', authorize(UserRole.ADMIN), deleteJob);

export default router;
