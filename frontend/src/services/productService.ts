import api from './api';

export interface Product {
  _id: string;
  productName: string;
  category: string;
  sku: string;
  quantityInStock: number;
  costPrice: number;
  sellingPrice: number;
  supplier: string;
  lowStockThreshold: number;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductDto {
  productName: string;
  category: string;
  sku: string;
  quantityInStock: number;
  costPrice: number;
  sellingPrice: number;
  supplier: string;
  lowStockThreshold: number;
}

export interface ProductsResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export const productService = {
  getAll: async (params?: {
    search?: string;
    category?: string;
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<ProductsResponse> => {
    const response = await api.get('/products', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<Product> => {
    const response = await api.get(`/products/${id}`);
    return response.data.data;
  },

  create: async (data: CreateProductDto): Promise<Product> => {
    const response = await api.post('/products', data);
    return response.data.data;
  },

  update: async (id: string, data: Partial<CreateProductDto>): Promise<Product> => {
    const response = await api.put(`/products/${id}`, data);
    return response.data.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
  },

  getLowStock: async (): Promise<Product[]> => {
    const response = await api.get('/products/low-stock');
    return response.data.data;
  },
};
