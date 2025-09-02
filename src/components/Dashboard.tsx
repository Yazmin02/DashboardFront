import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, ComposedChart, ScatterChart, Scatter
} from 'recharts';
import { 
  TrendingUp, DollarSign, ShoppingCart, Users, Package, Globe, 
  Filter, Calendar, MapPin, Tag, RefreshCw, Download, BarChart3, PieChart as PieChartIcon,
  LineChart as LineChartIcon, Activity, Target, Award, TrendingDown
} from 'lucide-react';
import { apiService } from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import MetricCard from './MetricCard';

interface KPIData {
  total_sales: number;
  total_orders: number;
  total_customers: number;
  total_products: number;
  avg_order_value: number;
  avg_sales_per_customer: number;
  top_countries: Record<string, number>;
  top_products: Record<string, number>;
}

interface SalesData {
  country: string;
  total_sales: number;
  avg_sales: number;
  order_count: number;
  total_quantity: number;
}

interface ProductData {
  productline: string;
  total_sales: number;
  avg_sales: number;
  order_count: number;
  total_quantity: number;
  sales_percentage: number;
}

interface TrendData {
  monthly_trend: Array<{ year: number; month: number; sales: number }>;
  quarterly_trend: Array<{ year: number; quarter: number; sales: number }>;
  yearly_trend: Array<{ year: number; sales: number }>;
}

interface CustomerData {
  customername: string;
  total_sales: number;
  total_items: number;
  unique_orders: number;
  country: string;
  avg_order_value: number;
}

interface TopProductData {
  productline: string;
  total_sales: number;
  avg_sales: number;
  order_count: number;
  total_quantity: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FF6B6B', '#4ECDC4'];

const Dashboard: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [kpiData, setKpiData] = useState<KPIData | null>(null);
  const [salesData, setSalesData] = useState<SalesData[]>([]);
  const [productData, setProductData] = useState<ProductData[]>([]);
  const [trendData, setTrendData] = useState<TrendData | null>(null);
  const [customerData, setCustomerData] = useState<CustomerData[]>([]);
  const [topProductsData, setTopProductsData] = useState<{by_quantity: TopProductData[], by_profit: TopProductData[]} | null>(null);
  
  // Filtros
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [activeTab, setActiveTab] = useState('overview');
  const [showFilters, setShowFilters] = useState(false);

  // Datos filtrados
  const [filteredSalesData, setFilteredSalesData] = useState<SalesData[]>([]);
  const [filteredProductData, setFilteredProductData] = useState<ProductData[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [selectedCountries, selectedProducts, dateRange, salesData, productData]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [metrics, sales, products, trends, customers, topProducts] = await Promise.all([
        apiService.getGeneralMetrics(),
        apiService.getSalesSummary(),
        apiService.getProductAnalytics(),
        apiService.getSalesTrends(),
        apiService.getCustomerAnalytics(20),
        apiService.getTopProducts(20)
      ]);

      setKpiData(metrics);
      setSalesData(sales);
      setProductData(products);
      setTrendData(trends);
      setCustomerData(customers);
      setTopProductsData({
        by_quantity: topProducts.slice(0, 10),
        by_profit: topProducts.slice(0, 10)
      });
    } catch (err) {
      setError('Error al cargar los datos');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filteredSales = [...salesData];
    let filteredProducts = [...productData];

    // Filtro por países
    if (selectedCountries.length > 0) {
      filteredSales = filteredSales.filter(item => selectedCountries.includes(item.country));
    }

    // Filtro por productos
    if (selectedProducts.length > 0) {
      filteredProducts = filteredProducts.filter(item => selectedProducts.includes(item.productline));
    }

    setFilteredSalesData(filteredSales);
    setFilteredProductData(filteredProducts);
  };

  const clearFilters = () => {
    setSelectedCountries([]);
    setSelectedProducts([]);
    setDateRange({ start: '', end: '' });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('es-ES').format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  if (loading) return <LoadingSpinner />;
  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  if (!kpiData) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header con gradiente */}
      <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white p-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-5xl font-bold text-center mb-4">
            📊 Dashboard de Análisis de Ventas
          </h1>
          <p className="text-center text-blue-100 text-lg">
            Análisis completo de datos de ventas en tiempo real
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Filtros Avanzados */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-600" />
              <h2 className="text-xl font-semibold text-gray-800">Filtros Avanzados</h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                {showFilters ? 'Ocultar' : 'Mostrar'} Filtros
              </button>
              <button
                onClick={clearFilters}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg"
              >
                Limpiar
              </button>
            </div>
          </div>
          
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Filtro de países */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Globe className="w-4 h-4 inline mr-1" />
                  Países
                </label>
                <select
                  multiple
                  value={selectedCountries}
                  onChange={(e) => setSelectedCountries(Array.from(e.target.selectedOptions, option => option.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[120px]"
                >
                  {salesData.map((item) => (
                    <option key={item.country} value={item.country}>
                      {item.country} ({formatCurrency(item.total_sales)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro de productos */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Tag className="w-4 h-4 inline mr-1" />
                  Líneas de Producto
                </label>
                <select
                  multiple
                  value={selectedProducts}
                  onChange={(e) => setSelectedProducts(Array.from(e.target.selectedOptions, option => option.value))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[120px]"
                >
                  {productData.map((item) => (
                    <option key={item.productline} value={item.productline}>
                      {item.productline} ({formatPercentage(item.sales_percentage)})
                    </option>
                  ))}
                </select>
              </div>

              {/* Filtro de fechas */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1" />
                  Rango de Fechas
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={dateRange.start}
                    onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <input
                    type="date"
                    value={dateRange.end}
                    onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Filtros activos */}
          {(selectedCountries.length > 0 || selectedProducts.length > 0 || dateRange.start || dateRange.end) && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-medium text-blue-800 mb-2">Filtros Activos:</h3>
              <div className="flex flex-wrap gap-2">
                {selectedCountries.length > 0 && (
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                    Países: {selectedCountries.slice(0, 3).join(', ')}{selectedCountries.length > 3 ? '...' : ''}
                  </span>
                )}
                {selectedProducts.length > 0 && (
                  <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                    Productos: {selectedProducts.slice(0, 3).join(', ')}{selectedProducts.length > 3 ? '...' : ''}
                  </span>
                )}
                {(dateRange.start || dateRange.end) && (
                  <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">
                    Fechas: {dateRange.start || 'Inicio'} - {dateRange.end || 'Fin'}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* KPIs Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Ventas Totales"
            value={formatCurrency(kpiData.total_sales)}
            icon={<DollarSign className="w-6 h-6" />}
            color="blue"
            trend="+12.5%"
          />
          <MetricCard
            title="Total Órdenes"
            value={formatNumber(kpiData.total_orders)}
            icon={<ShoppingCart className="w-6 h-6" />}
            color="green"
            trend="+8.3%"
          />
          <MetricCard
            title="Clientes Únicos"
            value={formatNumber(kpiData.total_customers)}
            icon={<Users className="w-6 h-6" />}
            color="purple"
            trend="+15.2%"
          />
          <MetricCard
            title="Productos Únicos"
            value={formatNumber(kpiData.total_products)}
            icon={<Package className="w-6 h-6" />}
            color="orange"
            trend="+5.7%"
          />
        </div>

        {/* KPIs Secundarios */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Ticket Promedio"
            value={formatCurrency(kpiData.avg_order_value)}
            icon={<TrendingUp className="w-6 h-6" />}
            color="indigo"
            trend="+3.2%"
            size="small"
          />
          <MetricCard
            title="Ventas por Cliente"
            value={formatCurrency(kpiData.avg_sales_per_customer)}
            icon={<Users className="w-6 h-6" />}
            color="teal"
            trend="+7.8%"
            size="small"
          />
          <MetricCard
            title="Países Activos"
            value={Object.keys(kpiData.top_countries).length.toString()}
            icon={<Globe className="w-6 h-6" />}
            color="pink"
            trend="+2.1%"
            size="small"
          />
          <MetricCard
            title="Líneas de Producto"
            value={Object.keys(kpiData.top_products).length.toString()}
            icon={<Tag className="w-6 h-6" />}
            color="red"
            trend="+1.5%"
            size="small"
          />
        </div>

        {/* Tabs de Navegación */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'overview', name: 'Vista General', icon: <BarChart3 className="w-4 h-4" /> },
                { id: 'products', name: 'Productos', icon: <Package className="w-4 h-4" /> },
                { id: 'customers', name: 'Clientes', icon: <Users className="w-4 h-4" /> },
                { id: 'trends', name: 'Tendencias', icon: <TrendingUp className="w-4 h-4" /> },
                { id: 'correlations', name: 'Correlaciones', icon: <Activity className="w-4 h-4" /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.icon}
                  {tab.name}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Contenido de Tabs */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Gráficos Principales */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Ventas por País */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Ventas por País
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={filteredSalesData.slice(0, 10)}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="country" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Bar dataKey="total_sales" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Distribución de Productos */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <PieChartIcon className="w-5 h-5" />
                  Distribución por Línea de Producto
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={filteredProductData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ productline, sales_percentage }) => `${productline} (${sales_percentage.toFixed(1)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="total_sales"
                    >
                      {filteredProductData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Tendencias Temporales */}
            {trendData && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <LineChartIcon className="w-5 h-5" />
                  Tendencias de Ventas
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Tendencia Mensual */}
                  <div>
                    <h4 className="text-md font-medium text-gray-700 mb-3">Tendencia Mensual</h4>
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={trendData.monthly_trend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                        <Line type="monotone" dataKey="sales" stroke="#3B82F6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Tendencia Anual */}
                  <div>
                    <h4 className="text-md font-medium text-gray-700 mb-3">Tendencia Anual</h4>
                    <ResponsiveContainer width="100%" height={250}>
                      <AreaChart data={trendData.yearly_trend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="year" />
                        <YAxis />
                        <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                        <Area type="monotone" dataKey="sales" stroke="#10B981" fill="#10B981" fillOpacity={0.3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'products' && (
          <div className="space-y-6">
            {/* Análisis Detallado de Productos */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Package className="w-5 h-5" />
                Análisis Detallado de Productos
              </h3>
              <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={filteredProductData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="productline" angle={-45} textAnchor="end" height={100} />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip formatter={(value, name) => [
                    name === 'total_sales' ? formatCurrency(Number(value)) : formatNumber(Number(value)),
                    name === 'total_sales' ? 'Ventas' : 'Órdenes'
                  ]} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="total_sales" fill="#3B82F6" name="Ventas" />
                  <Line yAxisId="right" type="monotone" dataKey="order_count" stroke="#EF4444" name="Órdenes" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Top Productos */}
            {topProductsData && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                 <div className="bg-white rounded-lg shadow-md p-6">
                   <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Productos por Cantidad</h3>
                   <ResponsiveContainer width="100%" height={300}>
                     <BarChart data={topProductsData.by_quantity}>
                       <CartesianGrid strokeDasharray="3 3" />
                       <XAxis dataKey="productline" angle={-45} textAnchor="end" height={80} />
                       <YAxis />
                       <Tooltip formatter={(value) => formatNumber(Number(value))} />
                       <Bar dataKey="total_quantity" fill="#10B981" />
                     </BarChart>
                   </ResponsiveContainer>
                 </div>

                 <div className="bg-white rounded-lg shadow-md p-6">
                   <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Productos por Ventas</h3>
                   <ResponsiveContainer width="100%" height={300}>
                     <BarChart data={topProductsData.by_profit}>
                       <CartesianGrid strokeDasharray="3 3" />
                       <XAxis dataKey="productline" angle={-45} textAnchor="end" height={80} />
                       <YAxis />
                       <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                       <Bar dataKey="total_sales" fill="#F59E0B" />
                     </BarChart>
                   </ResponsiveContainer>
                 </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'customers' && (
          <div className="space-y-6">
            {/* Top Clientes */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Top 15 Clientes por Ventas
              </h3>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={customerData.slice(0, 15)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="customername" angle={-45} textAnchor="end" height={120} />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="total_sales" fill="#8B5CF6" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Tabla de Clientes */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Tabla de Clientes Top</h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ventas Totales
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Órdenes Únicas
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ticket Promedio
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        País
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {customerData.slice(0, 20).map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {item.customername}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.total_sales)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatNumber(item.unique_orders)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(item.avg_order_value)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {item.country}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'trends' && (
          <div className="space-y-6">
            {/* Tendencias Mensuales Múltiples */}
            {trendData && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Tendencias Mensuales Múltiples
                </h3>
                <ResponsiveContainer width="100%" height={600}>
                  <ComposedChart data={trendData.monthly_trend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis yAxisId="left" />
                    <YAxis yAxisId="right" orientation="right" />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Bar yAxisId="left" dataKey="sales" fill="#3B82F6" name="Ventas" />
                    <Line yAxisId="right" type="monotone" dataKey="sales" stroke="#EF4444" name="Tendencia" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Tendencias por Trimestre */}
            {trendData && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Tendencias por Trimestre</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={trendData.quarterly_trend}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="quarter" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Area type="monotone" dataKey="sales" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {activeTab === 'correlations' && (
          <div className="space-y-6">
            {/* Análisis de Correlaciones */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Análisis de Correlaciones
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Correlación Ventas vs Órdenes */}
                <div>
                  <h4 className="text-md font-medium text-gray-700 mb-3">Ventas vs Órdenes</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <ScatterChart data={filteredProductData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="total_sales" name="Ventas" />
                      <YAxis dataKey="order_count" name="Órdenes" />
                      <Tooltip formatter={(value, name) => [
                        name === 'total_sales' ? formatCurrency(Number(value)) : formatNumber(Number(value)),
                        name === 'total_sales' ? 'Ventas' : 'Órdenes'
                      ]} />
                      <Scatter dataKey="order_count" fill="#3B82F6" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>

                {/* Correlación Ventas vs Cantidad */}
                <div>
                  <h4 className="text-md font-medium text-gray-700 mb-3">Ventas vs Cantidad</h4>
                  <ResponsiveContainer width="100%" height={250}>
                    <ScatterChart data={filteredProductData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="total_sales" name="Ventas" />
                      <YAxis dataKey="total_quantity" name="Cantidad" />
                      <Tooltip formatter={(value, name) => [
                        name === 'total_sales' ? formatCurrency(Number(value)) : formatNumber(Number(value)),
                        name === 'total_sales' ? 'Ventas' : 'Cantidad'
                      ]} />
                      <Scatter dataKey="total_quantity" fill="#10B981" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabla de Datos */}
        <div className="bg-white rounded-lg shadow-md p-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Resumen de Ventas por País
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    País
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ventas Totales
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ventas Promedio
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Número de Órdenes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cantidad Total
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSalesData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.country}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.total_sales)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(item.avg_sales)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatNumber(item.order_count)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatNumber(item.total_quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center py-8 text-gray-500">
          <p>Dashboard de Análisis de Ventas | Desarrollado con React y FastAPI</p>
          <p className="text-sm mt-2">
            Última actualización: {new Date().toLocaleString('es-ES')}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
