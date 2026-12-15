import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArrowRight, Tag } from 'lucide-react';
import DealCard from '../components/deals/DealCard';
import DealDetailsModal from '../components/deals/DealDetailsModal';
import { useCart } from '../hooks/useCart';
import { useMenuData } from '../hooks/useMenuData';

const Deals = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedDeal, setSelectedDeal] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const { items: cartItems } = useCart();
  const { deals, loading, error } = useMenuData();

  // Handle deal query parameter (open modal directly, optionally in edit mode)
  useEffect(() => {
    const dealParam = searchParams.get('deal');
    const editParam = searchParams.get('edit');
    if (dealParam && deals.length > 0) {
      const deal = deals.find((d) => d.id.toString() === dealParam);
      if (deal) {
        setSelectedDeal(deal);
        if (editParam) {
          const cartItem = cartItems.find((i) => i.cartItemId === editParam);
          setEditingItem(cartItem || null);
        } else {
          setEditingItem(null);
        }
      }
    }
  }, [searchParams, cartItems, deals]);

  const handleSelectDeal = (deal) => {
    setSelectedDeal(deal);
    setEditingItem(null);
    setSearchParams({ deal: deal.id.toString() }, { replace: true });
  };

  const handleCloseModal = () => {
    setSelectedDeal(null);
    setEditingItem(null);
    setSearchParams({}, { replace: true });
  };

  return (
    <div>
      {/* Header */}
      <section className="relative bg-dark text-white overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-dark via-dark-light to-primary-dark opacity-95" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
            <Tag className="w-4 h-4 text-gold" />
            <span className="text-sm font-medium text-gold">Limited Time Offers</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-heading font-bold mb-4">
            Special <span className="text-gold">Deals</span>
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Save more with our specially curated combo deals and offers. Perfect for
            families, friends, and solo cravings.
          </p>
        </div>
      </section>

      {/* Deals Grid */}
      <div className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg">Loading deals...</p>
            </div>
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-red-500 text-lg mb-2">Failed to load deals</p>
              <p className="text-gray-500 text-sm">{error}</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {deals.map((deal) => (
                  <DealCard key={deal.id} deal={deal} onSelect={handleSelectDeal} />
                ))}
              </div>

              {/* CTA */}
              <div className="text-center mt-16">
                <p className="text-gray-600 text-lg mb-6">
                  Want to see our full menu? Check out all our delicious options.
                </p>
                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-8 py-4 rounded-full transition-all duration-200 shadow-soft hover:shadow-hover"
                >
                  View Full Menu
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Deal Details Modal */}
      {selectedDeal && (
        <DealDetailsModal
          deal={selectedDeal}
          editingItem={editingItem}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Deals;
