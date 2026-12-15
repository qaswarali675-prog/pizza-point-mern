import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import DealCard from './DealCard';

const SpecialDeals = ({ deals = [] }) => {
  const featuredDeals = deals.filter((d) => d.featured).slice(0, 4);

  return (
    <section className="py-16 lg:py-24 bg-dark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-heading font-bold mb-3">
            Big Taste. <span className="text-gold">Better Deals.</span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Save more with our specially curated combo deals and offers.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredDeals.map((deal) => (
            <DealCard key={deal.id} deal={deal} />
          ))}
        </div>

        <div className="text-center mt-12">
          <Link
            to="/deals"
            className="inline-flex items-center gap-2 bg-gold hover:bg-gold-light text-dark font-bold px-8 py-4 rounded-full transition-all duration-200 shadow-card hover:scale-105"
          >
            View All Deals
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default SpecialDeals;
