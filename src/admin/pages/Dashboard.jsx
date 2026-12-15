import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import {
  ShoppingBag,
  Clock,
  CheckCircle,
  ChefHat,
  Package,
  XCircle,
  DollarSign,
  UtensilsCrossed,
  TrendingUp,
  ArrowRight,
} from 'lucide-react';
import { adminDashboardService } from '../services/adminDashboardService';
import { adminOrderService } from '../services/adminOrderService';
import { formatCurrency } from '../../utils/formatCurrency';
import { ApiError } from '../../services/apiClient';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [summaryData, ordersData] = await Promise.all([
          adminDashboardService.getSummary(),
          adminOrderService.getOrders({ limit: 5 }),
        ]);
        setSummary(summaryData);
        setRecentOrders(ordersData.orders || []);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setError('Session expired. Please login again.');
        } else {
          setError(err.message || 'Failed to load dashboard data');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 shadow-soft animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
              <div className="h-8 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-soft text-center">
        <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-heading font-semibold text-dark mb-2">Error Loading Dashboard</h3>
        <p className="text-gray-600 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = summary?.data || {};
  const orders = stats.orders || {};
  const revenue = stats.revenue || {};
  const products = stats.products || {};
  const byStatus = orders.byStatus || {};

  const kpiCards = [
    {
      title: "Today's Orders",
      value: orders.today || 0,
      icon: ShoppingBag,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
    },
    {
      title: 'Pending Orders',
      value: orders.pending || 0,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
    },
    {
      title: 'Confirmed',
      value: byStatus.Confirmed || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-600',
    },
    {
      title: 'Preparing',
      value: byStatus.Preparing || 0,
      icon: ChefHat,
      color: 'bg-orange-500',
      textColor: 'text-orange-600',
    },
    {
      title: 'Completed',
      value: byStatus.Completed || 0,
      icon: Package,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
    },
    {
      title: 'Cancelled',
      value: byStatus.Cancelled || 0,
      icon: XCircle,
      color: 'bg-red-500',
      textColor: 'text-red-600',
    },
    {
      title: "Today's Sales",
      value: formatCurrency(revenue.today || 0),
      icon: DollarSign,
      color: 'bg-emerald-500',
      textColor: 'text-emerald-600',
    },
    {
      title: 'Total Products',
      value: products.total || 0,
      icon: UtensilsCrossed,
      color: 'bg-pink-500',
      textColor: 'text-pink-600',
    },
  ];

  const statusData = [
    { label: 'Pending', count: byStatus.Pending || 0, color: 'bg-yellow-500' },
    { label: 'Confirmed', count: byStatus.Confirmed || 0, color: 'bg-blue-500' },
    { label: 'Preparing', count: byStatus.Preparing || 0, color: 'bg-orange-500' },
    { label: 'Ready/Out', count: (byStatus['Ready for Pickup'] || 0) + (byStatus['Out for Delivery'] || 0), color: 'bg-purple-500' },
    { label: 'Completed', count: byStatus.Completed || 0, color: 'bg-green-500' },
    { label: 'Cancelled', count: byStatus.Cancelled || 0, color: 'bg-red-500' },
  ];

  const totalOrders = orders.total || 0;

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="bg-white rounded-xl p-5 shadow-soft hover:shadow-card transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-12 h-12 ${card.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">{card.title}</p>
              <p className={`text-2xl font-heading font-bold ${card.textColor}`}>
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by Status */}
        <div className="bg-white rounded-xl p-6 shadow-soft">
          <h3 className="font-heading font-semibold text-lg text-dark mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Orders by Status
          </h3>
          <div className="space-y-3">
            {statusData.map((item) => {
              const percentage = totalOrders > 0 ? (item.count / totalOrders) * 100 : 0;
              return (
                <div key={item.label}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">{item.label}</span>
                    <span className="text-sm font-semibold text-dark">{item.count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`${item.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Revenue Summary */}
        <div className="bg-white rounded-xl p-6 shadow-soft">
          <h3 className="font-heading font-semibold text-lg text-dark mb-4 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-primary" />
            Revenue Summary
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Today's Revenue</p>
                <p className="text-2xl font-heading font-bold text-dark">
                  {formatCurrency(revenue.today || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-emerald-600" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-heading font-bold text-dark">
                  {formatCurrency(revenue.total || 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">This Week Orders</p>
                <p className="text-2xl font-heading font-bold text-dark">
                  {orders.thisWeek || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <ShoppingBag className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-xl shadow-soft overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h3 className="font-heading font-semibold text-lg text-dark">Recent Orders</h3>
          <Link
            to="/admin/orders"
            className="flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-dark transition-colors"
          >
            View All
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                    No orders yet
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-dark">
                      {order.orderId}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {order.customer?.name}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        order.orderType === 'delivery'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {order.orderType === 'delivery' ? 'Delivery' : 'Takeaway'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-dark">
                      {formatCurrency(order.pricing?.total || 0)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' :
                        order.status === 'Confirmed' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'Preparing' ? 'bg-orange-100 text-orange-800' :
                        order.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        order.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleString('en-PK', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/admin/orders/${order._id}`}
                        className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
