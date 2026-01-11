import api from './api';

export interface PartUsed {
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Job {
  _id: string;
  jobId: string;
  customerId: string | { _id: string; fullName: string; phoneNumber: string; email?: string };
  deviceName: string;
  problemDescription: string;
  assignedTechnician: string;
  status: 'received' | 'diagnosing' | 'repairing' | 'completed' | 'cancelled';
  partsUsed: PartUsed[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobDto {
  customerId: string;
  deviceName: string;
  problemDescription: string;
  assignedTechnician: string;
  status?: string;
  partsUsed?: PartUsed[];
  notes?: string;
}

export interface JobsResponse {
  jobs: Job[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const jobService = {
  getAll: async (params?: {
    customerId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<JobsResponse> => {
    const response = await api.get('/jobs', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<Job> => {
    const response = await api.get(`/jobs/${id}`);
    return response.data.data;
  },

  create: async (data: CreateJobDto): Promise<Job> => {
    const response = await api.post('/jobs', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<CreateJobDto>): Promise<Job> => {
    const response = await api.put(`/jobs/${id}`, data);
    return response.data.data;
  },

  updateStatus: async (id: string, status: string): Promise<Job> => {
    const response = await api.patch(`/jobs/${id}/status`, { status });
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/jobs/${id}`);
  },
};
