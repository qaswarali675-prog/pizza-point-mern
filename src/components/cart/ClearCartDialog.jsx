import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

const ClearCartDialog = ({ isOpen, onConfirm, onCancel }) => {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement;
      const timer = setTimeout(() => dialogRef.current?.focus(), 50);
      return () => {
        clearTimeout(timer);
        if (previousFocusRef.current) previousFocusRef.current.focus();
      };
    }
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) onCancel();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/50"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="clear-cart-title"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-card outline-none"
      >
        <div className="w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-7 h-7 text-primary" />
        </div>
        <h3 id="clear-cart-title" className="font-heading font-bold text-xl text-center mb-2">
          Clear Your Cart?
        </h3>
        <p className="text-gray-600 text-sm text-center mb-6">
          This will remove all items from your cart. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 border border-gray-200 rounded-full font-semibold text-dark hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-3 bg-primary hover:bg-primary-dark text-white rounded-full font-semibold transition-colors"
          >
            Clear Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClearCartDialog;
