import { Link } from 'react-router';
import { ShoppingCart, CreditCard, CheckCircle } from 'lucide-react';

const steps = [
  { id: 'cart', label: 'Shopping Cart', icon: ShoppingCart, path: '/cart' },
  { id: 'checkout', label: 'Checkout', icon: CreditCard, path: '/checkout' },
  { id: 'confirmation', label: 'Order Confirmation', icon: CheckCircle, path: null },
];

const CheckoutProgress = ({ currentStep = 'checkout' }) => {
  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <nav aria-label="Checkout progress" className="mb-8">
      <ol className="flex items-center justify-center gap-0">
        {steps.map((step, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isFuture = index > currentIndex;
          const StepIcon = step.icon;

          return (
            <li key={step.id} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                {step.path && !isCurrent ? (
                  <Link
                    to={step.path}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted
                        ? 'bg-green text-white'
                        : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
                    }`}
                    aria-label={`Go to ${step.label}`}
                  >
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                  </Link>
                ) : (
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCurrent
                        ? 'bg-primary text-white ring-4 ring-primary/20'
                        : isCompleted
                          ? 'bg-green text-white'
                          : 'bg-gray-200 text-gray-400'
                    }`}
                    aria-current={isCurrent ? 'step' : undefined}
                  >
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <StepIcon className="w-5 h-5" />}
                  </div>
                )}
                <span
                  className={`mt-2 text-xs font-medium hidden sm:block ${
                    isCurrent ? 'text-primary' : isCompleted ? 'text-green' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-0.5 mx-2 sm:mx-4 mt-[-1rem] ${
                    isCompleted ? 'bg-green' : 'bg-gray-200'
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default CheckoutProgress;
