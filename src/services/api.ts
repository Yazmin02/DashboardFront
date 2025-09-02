import axios from 'axios';
import {
  DataInfo,
  SalesSummary,
  TopProduct,
  CountryAnalysis,
  SalesByDate,
  ProductAnalytics,
  CustomerAnalytics,
  SalesTrends,
  GeneralMetrics,
  HealthCheck
} from '../types/api';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const apiService = {
  // Información del dataset
  getDataInfo: async (): Promise<DataInfo> => {
    const response = await api.get('/data/info');
    return response.data;
  },

  // Resumen de ventas
  getSalesSummary: async (): Promise<SalesSummary[]> => {
    const response = await api.get('/sales/summary');
    return response.data;
  },

  // Top productos
  getTopProducts: async (limit: number = 10): Promise<TopProduct[]> => {
    const response = await api.get(`/sales/top-products?limit=${limit}`);
    return response.data;
  },

  // Análisis por país
  getCountryAnalysis: async (country: string): Promise<CountryAnalysis> => {
    const response = await api.get(`/sales/by-country/${country}`);
    return response.data;
  },

  // Ventas por fecha
  getSalesByDate: async (
    startDate?: string,
    endDate?: string,
    groupBy: string = 'month'
  ): Promise<SalesByDate[]> => {
    const params = new URLSearchParams();
    if (startDate) params.append('start_date', startDate);
    if (endDate) params.append('end_date', endDate);
    params.append('group_by', groupBy);
    
    const response = await api.get(`/sales/by-date?${params.toString()}`);
    return response.data;
  },

  // Análisis de productos
  getProductAnalytics: async (): Promise<ProductAnalytics[]> => {
    const response = await api.get('/analytics/products');
    return response.data;
  },

  // Análisis de clientes
  getCustomerAnalytics: async (limit: number = 10): Promise<CustomerAnalytics[]> => {
    const response = await api.get(`/analytics/customers?limit=${limit}`);
    return response.data;
  },

  // Tendencias de ventas
  getSalesTrends: async (): Promise<SalesTrends> => {
    const response = await api.get('/analytics/trends');
    return response.data;
  },

  // Métricas generales
  getGeneralMetrics: async (): Promise<GeneralMetrics> => {
    const response = await api.get('/analytics/metrics');
    return response.data;
  },

  // Health check
  getHealthCheck: async (): Promise<HealthCheck> => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default apiService;
