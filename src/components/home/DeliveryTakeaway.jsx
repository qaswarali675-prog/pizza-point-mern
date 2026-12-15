import { Link } from 'react-router';
import { Bike, ShoppingBag, ArrowRight, MapPin, Banknote } from 'lucide-react';

const DeliveryTakeaway = () => {
  return (
    <section className="py-16 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-3">
            Delivery & <span className="text-primary">Takeaway</span>
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Choose how you'd like to enjoy your favourite food.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Home Delivery */}
          <div className="bg-cream rounded-2xl p-8 lg:p-10 hover:shadow-card transition-all duration-300">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
              <Bike className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-heading font-semibold text-2xl mb-4">Home Delivery</h3>
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-3 text-gray-600">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Order food from your home.</span>
              </li>
              <li className="flex items-start gap-3 text-gray-600">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Provide your delivery address at checkout.</span>
              </li>
              <li className="flex items-start gap-3 text-gray-600">
                <Banknote className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span>Cash on Delivery.</span>
              </li>
            </ul>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-6 py-3 rounded-full transition-all duration-200"
            >
              Order Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Takeaway */}
          <div className="bg-dark rounded-2xl p-8 lg:p-10 hover:shadow-card transition-all duration-300 text-white">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
              <ShoppingBag className="w-8 h-8 text-gold" />
            </div>
            <h3 className="font-heading font-semibold text-2xl mb-4">Takeaway</h3>
            <ul className="space-y-3 mb-8">
              <li className="flex items-start gap-3 text-gray-300">
                <ShoppingBag className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                <span>Place your order online.</span>
              </li>
              <li className="flex items-start gap-3 text-gray-300">
                <MapPin className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                <span>Collect your order from the pizza shop.</span>
              </li>
              <li className="flex items-start gap-3 text-gray-300">
                <Banknote className="w-5 h-5 text-gold flex-shrink-0 mt-0.5" />
                <span>Pay when you pick up.</span>
              </li>
            </ul>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-dark font-semibold px-6 py-3 rounded-full transition-all duration-200"
            >
              Order Now
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DeliveryTakeaway;
