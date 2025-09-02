// Tipos para la API de análisis de ventas

export interface DataInfo {
  total_records: number;
  total_columns: number;
  columns: string[];
  date_range: {
    start: string;
    end: string;
  };
  countries: number;
  products: number;
  total_sales: number;
}

export interface SalesSummary {
  country: string;
  total_sales: number;
  avg_sales: number;
  order_count: number;
  total_quantity: number;
}

export interface TopProduct {
  productline: string;
  total_sales: number;
  avg_sales: number;
  order_count: number;
  total_quantity: number;
}

export interface CountryAnalysis {
  country: string;
  total_sales: number;
  total_orders: number;
  products_by_sales: Array<{
    PRODUCTLINE: string;
    SALES: number;
  }>;
  sales_by_year: Array<{
    YEAR: number;
    SALES: number;
  }>;
  top_customers: Array<{
    CUSTOMERNAME: string;
    SALES: number;
  }>;
}

export interface SalesByDate {
  year?: number;
  month?: number;
  quarter?: number;
  period?: string;
  sales: number;
}

export interface ProductAnalytics {
  productline: string;
  total_sales: number;
  avg_sales: number;
  std_sales: number;
  order_count: number;
  total_quantity: number;
  avg_quantity: number;
  avg_price: number;
  min_price: number;
  max_price: number;
  sales_percentage: number;
}

export interface CustomerAnalytics {
  customername: string;
  total_sales: number;
  total_items: number;
  unique_orders: number;
  country: string;
  avg_order_value: number;
}

export interface SalesTrends {
  monthly_trend: Array<{
    year: number;
    month: number;
    sales: number;
  }>;
  quarterly_trend: Array<{
    year: number;
    quarter: number;
    sales: number;
  }>;
  yearly_trend: Array<{
    year: number;
    sales: number;
  }>;
}

export interface GeneralMetrics {
  total_sales: number;
  total_orders: number;
  total_customers: number;
  total_products: number;
  avg_order_value: number;
  avg_sales_per_customer: number;
  top_countries: Record<string, number>;
  top_products: Record<string, number>;
}

export interface HealthCheck {
  status: string;
  data_loaded: boolean;
  records_count: number;
  timestamp: string;
}
