import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Printer,
  ChefHat,
  CheckCircle,
  XCircle,
  Truck,
  Store,
  Package,
  Clock,
  Phone,
  MapPin,
  User,
  CreditCard,
} from 'lucide-react';
import { adminOrderService } from '../services/adminOrderService';
import { formatCurrency } from '../../utils/formatCurrency';
import { ApiError } from '../../services/apiClient';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [cancellationReason, setCancellationReason] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await adminOrderService.getOrderById(id);
        setOrder(data);
        setError(null);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setError('Order not found');
        } else {
          setError(err.message || 'Failed to load order');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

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

  const getNextStatus = () => {
    if (!order) return null;
    const transitions = {
      Pending: ['Confirmed', 'Cancelled'],
      Confirmed: ['Preparing', 'Cancelled'],
      Preparing: order.orderType === 'delivery' ? ['Out for Delivery', 'Cancelled'] : ['Ready for Pickup', 'Cancelled'],
      'Ready for Pickup': ['Completed', 'Cancelled'],
      'Out for Delivery': ['Completed', 'Cancelled'],
      Completed: [],
      Cancelled: [],
    };
    return transitions[order.status] || [];
  };

  const handleStatusUpdate = async () => {
    if (!selectedStatus) return;
    setUpdating(true);
    try {
      await adminOrderService.updateOrderStatus(id, selectedStatus, statusNote, cancellationReason);
      const data = await adminOrderService.getOrderById(id);
      setOrder(data);
      setShowStatusModal(false);
      setSelectedStatus('');
      setStatusNote('');
      setCancellationReason('');
    } catch (err) {
      alert(err.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/4 animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 shadow-soft animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
                <div className="space-y-3">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="h-4 bg-gray-100 rounded" />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-xl p-6 shadow-soft animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/2 mb-4" />
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-100 rounded" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-soft text-center">
        <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-heading font-semibold text-dark mb-2">Order Not Found</h3>
        <p className="text-gray-600 mb-4">{error || 'The order you are looking for does not exist.'}</p>
        <button
          onClick={() => navigate('/admin/orders')}
          className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-primary-dark transition-colors"
        >
          Back to Orders
        </button>
      </div>
    );
  }

  const nextStatuses = getNextStatus();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/admin/orders')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h2 className="text-2xl font-heading font-bold text-dark">{order.orderId}</h2>
            <p className="text-gray-600 text-sm">
              {new Date(order.createdAt).toLocaleString('en-PK', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print Receipt
          </button>
          {nextStatuses.length > 0 && (
            <button
              onClick={() => setShowStatusModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors"
            >
              <CheckCircle className="w-4 h-4" />
              Update Status
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <div className="bg-white rounded-xl shadow-soft overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="font-heading font-semibold text-lg text-dark">Order Items</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {order.items?.map((item, idx) => (
                <div key={idx} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded">
                          {item.quantity}x
                        </span>
                        <h4 className="font-semibold text-dark">{item.name}</h4>
                        {item.type === 'deal' && (
                          <span className="bg-gold text-dark text-xs font-bold px-2 py-1 rounded">DEAL</span>
                        )}
                      </div>
                      {item.size && (
                        <p className="text-sm text-gray-600 ml-10">
                          Size: {item.size.name} ({item.size.inches}")
                        </p>
                      )}
                      {item.crust && (
                        <p className="text-sm text-gray-600 ml-10">
                          Crust: {item.crust.name}
                        </p>
                      )}
                      {item.addOns && item.addOns.length > 0 && (
                        <p className="text-sm text-gray-600 ml-10">
                          Add-ons: {item.addOns.map((a) => a.name).join(', ')}
                        </p>
                      )}
                      {item.dealItems && item.dealItems.length > 0 && (
                        <p className="text-sm text-gray-600 ml-10">
                          Includes: {item.dealItems.join(', ')}
                        </p>
                      )}
                      {item.specialInstructions && (
                        <p className="text-sm text-yellow-700 bg-yellow-50 px-3 py-1 rounded mt-2 ml-10">
                          Note: {item.specialInstructions}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-dark">{formatCurrency(item.itemTotal)}</p>
                      <p className="text-xs text-gray-500">{formatCurrency(item.unitPrice)} each</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Price Summary */}
          <div className="bg-white rounded-xl shadow-soft p-6">
            <h3 className="font-heading font-semibold text-lg text-dark mb-4">Price Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-medium text-dark">{formatCurrency(order.pricing?.subtotal || 0)}</span>
              </div>
              {order.pricing?.discount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Discount</span>
                  <span className="font-medium text-green-600">-{formatCurrency(order.pricing.discount)}</span>
                </div>
              )}
              {order.pricing?.deliveryCharges > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Charges</span>
                  <span className="font-medium text-dark">{formatCurrency(order.pricing.deliveryCharges)}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-gray-200">
                <span className="font-semibold text-dark">Total</span>
                <span className="text-xl font-heading font-bold text-primary">
                  {formatCurrency(order.pricing?.total || 0)}
                </span>
              </div>
            </div>
          </div>

          {/* Status History */}
          <div className="bg-white rounded-xl shadow-soft p-6">
            <h3 className="font-heading font-semibold text-lg text-dark mb-4">Order Timeline</h3>
            <div className="space-y-4">
              {order.statusHistory?.map((entry, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-primary' : 'bg-gray-300'}`} />
                    {idx < order.statusHistory.length - 1 && (
                      <div className="w-0.5 h-full bg-gray-200 mt-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="font-medium text-dark">{entry.status}</p>
                    <p className="text-sm text-gray-600">{entry.note}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(entry.changedAt).toLocaleString('en-PK')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Order Info */}
          <div className="bg-white rounded-xl shadow-soft p-6">
            <h3 className="font-heading font-semibold text-lg text-dark mb-4">Order Information</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status</span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Type</span>
                <span className="text-sm font-medium text-dark capitalize">{order.orderType}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Payment</span>
                <span className="text-sm font-medium text-dark">
                  {order.paymentMethod === 'cash_on_delivery' ? 'Cash on Delivery' : 'Cash at Pickup'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Payment Status</span>
                <span className="text-sm font-medium text-dark capitalize">{order.paymentStatus}</span>
              </div>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-xl shadow-soft p-6">
            <h3 className="font-heading font-semibold text-lg text-dark mb-4">Customer Information</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <User className="w-5 h-5 text-gray-400 mt-0.5" />
                <div>
                  <p className="font-medium text-dark">{order.customer?.name}</p>
                  <p className="text-sm text-gray-600">{order.customer?.phone}</p>
                  {order.customer?.altPhone && (
                    <p className="text-sm text-gray-600">Alt: {order.customer.altPhone}</p>
                  )}
                </div>
              </div>
              {order.orderType === 'delivery' && order.address && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-dark">Delivery Address</p>
                    <p className="text-sm text-gray-600">
                      {order.address.houseNumber}, {order.address.street}
                    </p>
                    <p className="text-sm text-gray-600">
                      {order.address.area}, {order.address.city}
                    </p>
                    {order.address.landmark && (
                      <p className="text-sm text-gray-600">Near: {order.address.landmark}</p>
                    )}
                    {order.address.deliveryInstructions && (
                      <p className="text-sm text-yellow-700 bg-yellow-50 px-2 py-1 rounded mt-1">
                        {order.address.deliveryInstructions}
                      </p>
                    )}
                  </div>
                </div>
              )}
              {order.orderType === 'takeaway' && order.pickupInstructions && (
                <div className="flex items-start gap-3">
                  <Store className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-dark">Pickup Instructions</p>
                    <p className="text-sm text-gray-600">{order.pickupInstructions}</p>
                  </div>
                </div>
              )}
              {order.orderInstructions && (
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="font-medium text-dark">Order Instructions</p>
                    <p className="text-sm text-gray-600">{order.orderInstructions}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status Update Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-heading font-semibold text-dark mb-4">Update Order Status</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark mb-2">New Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                >
                  <option value="">Select status...</option>
                  {nextStatuses.map((status) => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>
              {selectedStatus === 'Cancelled' && (
                <div>
                  <label className="block text-sm font-medium text-dark mb-2">Cancellation Reason</label>
                  <textarea
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    rows={3}
                    placeholder="Reason for cancellation..."
                  />
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-dark mb-2">Note (optional)</label>
                <textarea
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  rows={2}
                  placeholder="Add a note..."
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowStatusModal(false)}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleStatusUpdate}
                disabled={!selectedStatus || updating}
                className="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderDetails;
