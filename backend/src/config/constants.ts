// JWT Token expiration times
export const JWT_ACCESS_EXPIRES_IN = '15m';
export const JWT_REFRESH_EXPIRES_IN = '7d';

// User Roles
export enum UserRole {
  ADMIN = 'admin',
  STAFF = 'staff',
}

// Job Status
export enum JobStatus {
  RECEIVED = 'received',
  DIAGNOSING = 'diagnosing',
  REPAIRING = 'repairing',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

// Product Status
export enum ProductStatus {
  IN_STOCK = 'in_stock',
  LOW_STOCK = 'low_stock',
  OUT_OF_STOCK = 'out_of_stock',
}
