import { Link } from 'react-router';
import { ArrowRight, Tag } from 'lucide-react';

const CallToAction = () => {
  return (
    <section className="relative py-16 lg:py-24 bg-primary overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary-dark to-dark opacity-95" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
          <Tag className="w-4 h-4 text-gold" />
          <span className="text-sm font-medium text-gold">Limited Time Offers</span>
        </div>
        <h2 className="text-3xl lg:text-4xl xl:text-5xl font-heading font-bold text-white mb-4">
          Hungry? Your Favourite Pizza Is Just a Click Away!
        </h2>
        <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
          Explore our delicious menu and enjoy freshly prepared food.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/menu"
            className="inline-flex items-center justify-center gap-2 bg-gold hover:bg-gold-light text-dark font-bold px-10 py-4 rounded-full transition-all duration-200 shadow-card hover:scale-105"
          >
            Order Now
            <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            to="/deals"
            className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold px-10 py-4 rounded-full transition-all duration-200 border border-white/20"
          >
            View Special Deals
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CallToAction;
