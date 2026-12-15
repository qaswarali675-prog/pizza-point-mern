import { CheckCircle } from 'lucide-react';

const OrderConfirmationCard = ({ orderId, submittedAt, customerName }) => {
  const formattedDate = submittedAt
    ? new Date(submittedAt).toLocaleString('en-PK', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    : null;

  return (
    <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-soft text-center">
      {/* Success icon */}
      <div className="w-20 h-20 bg-green/10 rounded-full flex items-center justify-center mx-auto mb-5">
        <CheckCircle className="w-12 h-12 text-green" />
      </div>

      <h1 className="text-2xl sm:text-3xl font-heading font-bold mb-2">
        Order Placed Successfully!
      </h1>
      <p className="text-gray-600 mb-6">
        Thank you, <span className="font-semibold text-dark">{customerName}</span>!
      </p>

      {/* Order ID */}
      <div className="bg-cream rounded-xl p-4 mb-4">
        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Order ID</p>
        <p className="font-mono font-bold text-lg text-primary">{orderId}</p>
      </div>

      {formattedDate && (
        <p className="text-sm text-gray-500 mb-4">
          Placed on {formattedDate}
        </p>
      )}

      <p className="text-sm text-gray-500">
        You will receive your order shortly. Please keep your Order ID for reference.
      </p>
    </div>
  );
};

export default OrderConfirmationCard;
