import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router';
import {
  Bell,
  Volume2,
  VolumeX,
  RefreshCw,
  Clock,
  Truck,
  Store,
  CheckCircle,
  XCircle,
  ChefHat,
  Package,
} from 'lucide-react';
import { adminOrderService } from '../services/adminOrderService';
import { formatCurrency } from '../../utils/formatCurrency';
import { ApiError } from '../../services/apiClient';

const LiveOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [newOrderIds, setNewOrderIds] = useState(new Set());
  const prevOrderIds = useRef(new Set());
  const audioRef = useRef(null);

  const fetchOrders = useCallback(async (isPolling = false) => {
    try {
      const data = await adminOrderService.getOrders({ status: 'Pending', limit: 50 });
      const newOrders = data.orders || [];

      // Detect new orders
      const currentIds = new Set(newOrders.map((o) => o._id));
      const newIds = new Set();
      currentIds.forEach((id) => {
        if (!prevOrderIds.current.has(id)) {
          newIds.add(id);
        }
      });

      if (newIds.size > 0 && !isPolling) {
        setNewOrderIds(newIds);
        if (soundEnabled && audioRef.current) {
          audioRef.current.play().catch(() => {});
        }
        // Clear new order highlight after 5 seconds
        setTimeout(() => setNewOrderIds(new Set()), 5000);
      }

      prevOrderIds.current = currentIds;
      setOrders(newOrders);
      setLastRefresh(new Date());
      setError(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Session expired. Please login again.');
      } else {
        setError(err.message || 'Failed to load orders');
      }
    } finally {
      setLoading(false);
    }
  }, [soundEnabled]);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => fetchOrders(true), 8000); // Poll every 8 seconds
    return () => clearInterval(interval);
  }, [fetchOrders]);

  const handleStatusUpdate = async (orderId, status, note = '') => {
    try {
      await adminOrderService.updateOrderStatus(orderId, status, note);
      fetchOrders(true);
    } catch (err) {
      alert(err.message || 'Failed to update order status');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Confirmed': return 'bg-blue-100 text-blue-800';
      case 'Preparing': return 'bg-orange-100 text-orange-800';
      case 'Ready for Pickup': return 'bg-purple-100 text-purple-800';
      case 'Out for Delivery': return 'bg-indigo-100 text-indigo-800';
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getNextActions = (order) => {
    const actions = [];
    if (order.status === 'Pending') {
      actions.push({ label: 'Accept', status: 'Confirmed', color: 'bg-green-500 hover:bg-green-600', icon: CheckCircle });
      actions.push({ label: 'Reject', status: 'Cancelled', color: 'bg-red-500 hover:bg-red-600', icon: XCircle });
    } else if (order.status === 'Confirmed') {
      actions.push({ label: 'Start Preparing', status: 'Preparing', color: 'bg-orange-500 hover:bg-orange-600', icon: ChefHat });
    } else if (order.status === 'Preparing') {
      if (order.orderType === 'delivery') {
        actions.push({ label: 'Out for Delivery', status: 'Out for Delivery', color: 'bg-indigo-500 hover:bg-indigo-600', icon: Truck });
      } else {
        actions.push({ label: 'Ready for Pickup', status: 'Ready for Pickup', color: 'bg-purple-500 hover:bg-purple-600', icon: Store });
      }
    } else if (order.status === 'Out for Delivery' || order.status === 'Ready for Pickup') {
      actions.push({ label: 'Complete', status: 'Completed', color: 'bg-green-500 hover:bg-green-600', icon: Package });
    }
    return actions;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-xl p-6 shadow-soft animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/4 mb-4" />
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-heading font-bold text-dark">Live Orders</h2>
          <p className="text-gray-600 text-sm mt-1">
            {orders.length} pending order{orders.length !== 1 ? 's' : ''}
            {lastRefresh && (
              <span className="ml-2 text-gray-400">
                • Last updated: {lastRefresh.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg transition-colors ${
              soundEnabled ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={soundEnabled ? 'Mute notifications' : 'Enable notifications'}
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <button
            onClick={() => fetchOrders()}
            className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
            title="Refresh now"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-600">
          {error}
        </div>
      )}

      {/* Orders Grid */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-xl p-12 shadow-soft text-center">
          <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-heading font-semibold text-dark mb-2">No Pending Orders</h3>
          <p className="text-gray-600">New orders will appear here automatically</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {orders.map((order) => {
            const isNew = newOrderIds.has(order._id);
            const actions = getNextActions(order);
            return (
              <div
                key={order._id}
                className={`bg-white rounded-xl shadow-soft overflow-hidden transition-all duration-300 ${
                  isNew ? 'ring-2 ring-primary ring-offset-2' : ''
                }`}
              >
                {/* Order Header */}
                <div className="p-4 border-b border-gray-100 bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-heading font-semibold text-dark">{order.orderId}</h3>
                      <p className="text-sm text-gray-600">{order.customer?.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        order.orderType === 'delivery' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {order.orderType === 'delivery' ? <Truck className="w-3 h-3 mr-1" /> : <Store className="w-3 h-3 mr-1" />}
                        {order.orderType === 'delivery' ? 'Delivery' : 'Takeaway'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Details */}
                <div className="p-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                    <Clock className="w-4 h-4" />
                    {new Date(order.createdAt).toLocaleString('en-PK', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>

                  {/* Items */}
                  <div className="space-y-2 mb-4">
                    {order.items?.slice(0, 3).map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">
                          {item.quantity}x {item.name}
                          {item.size && <span className="text-gray-500"> ({item.size.name})</span>}
                        </span>
                        <span className="font-medium text-dark">
                          {formatCurrency(item.itemTotal)}
                        </span>
                      </div>
                    ))}
                    {order.items?.length > 3 && (
                      <p className="text-xs text-gray-500">
                        +{order.items.length - 3} more items
                      </p>
                    )}
                  </div>

                  {/* Special Instructions */}
                  {order.orderInstructions && (
                    <div className="mb-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <p className="text-xs font-medium text-yellow-800 mb-1">Special Instructions:</p>
                      <p className="text-sm text-yellow-700">{order.orderInstructions}</p>
                    </div>
                  )}

                  {/* Total */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="font-semibold text-dark">Total</span>
                    <span className="text-xl font-heading font-bold text-primary">
                      {formatCurrency(order.pricing?.total || 0)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4">
                    <Link
                      to={`/admin/orders/${order._id}`}
                      className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors text-center"
                    >
                      View Details
                    </Link>
                    {actions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <button
                          key={action.status}
                          onClick={() => handleStatusUpdate(order._id, action.status)}
                          className={`flex-1 px-4 py-2 ${action.color} text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-1`}
                        >
                          <Icon className="w-4 h-4" />
                          {action.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LiveOrders;
