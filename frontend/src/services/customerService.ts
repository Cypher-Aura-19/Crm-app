import api from './api';

export interface Customer {
  _id: string;
  fullName: string;
  phoneNumber: string;
  email?: string;
  address: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCustomerDto {
  fullName: string;
  phoneNumber: string;
  email?: string;
  address: string;
  notes?: string;
}

export interface CustomersResponse {
  customers: Customer[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const customerService = {
  getAll: async (params?: { search?: string; page?: number; limit?: number }): Promise<CustomersResponse> => {
    const response = await api.get('/customers', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<Customer> => {
    const response = await api.get(`/customers/${id}`);
    return response.data.data;
  },

  create: async (data: CreateCustomerDto): Promise<Customer> => {
    const response = await api.post('/customers', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<CreateCustomerDto>): Promise<Customer> => {
    const response = await api.put(`/customers/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}`);
  },

  getRepairs: async (id: string) => {
    const response = await api.get(`/customers/${id}/repairs`);
    return response.data.data;
  },
};
