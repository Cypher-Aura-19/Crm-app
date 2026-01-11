import api from './api';

export interface DashboardStats {
  stats: {
    totalCustomers: number;
    activeJobs: number;
    totalInventoryValue: number;
  };
  jobsByStatus: {
    received: number;
    diagnosing: number;
    repairing: number;
    completed: number;
    cancelled: number;
  };
  lowStockProducts: Array<{
    _id: string;
    productName: string;
    sku: string;
    quantityInStock: number;
    status: string;
    lowStockThreshold: number;
  }>;
  recentJobs: Array<{
    _id: string;
    jobId: string;
    customerId: { _id: string; fullName: string; phoneNumber: string };
    deviceName: string;
    status: string;
    createdAt: string;
  }>;
}

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get('/dashboard/stats');
    return response.data.data;
  },
};
