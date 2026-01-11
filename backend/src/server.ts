import express from 'express';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database.js';
import { configureCORS, configureSecurity, apiRateLimit } from './middlewares/security.js';
import { errorHandler, notFoundHandler } from './utils/errors.js';

// Routes
import authRoutes from './modules/auth/routes/authRoutes.js';
import customerRoutes from './modules/customers/routes/customerRoutes.js';
import productRoutes from './modules/inventory/routes/productRoutes.js';
import jobRoutes from './modules/jobs/routes/jobRoutes.js';
import dashboardRoutes from './modules/dashboard/routes/dashboardRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
configureSecurity(app);
configureCORS(app);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use('/api/', apiRateLimit);

// Health check
app.get('/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/products', productRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handler (must be last)
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDatabase();
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  const { disconnectDatabase } = await import('./config/database.js');
  await disconnectDatabase();
  process.exit(0);
});
