import { Link } from 'react-router';
import { ArrowRight, Flame } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="relative bg-dark text-white overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-dark via-dark-light to-primary-dark opacity-95" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
              <Flame className="w-4 h-4 text-gold" />
              <span className="text-sm font-medium text-gold tracking-wide">FRESH • HOT • DELICIOUS</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold leading-tight mb-6">
              Every Slice.{' '}
              <span className="text-gold">A Perfect Bite.</span>
            </h1>
            <p className="text-lg text-gray-300 mb-8 max-w-lg mx-auto lg:mx-0">
              Enjoy freshly baked pizzas, delicious burgers, and irresistible deals
              delivered straight to your doorstep.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-light text-white font-semibold px-8 py-4 rounded-full transition-all duration-200 shadow-hover hover:scale-105"
              >
                Order Now
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/menu"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-semibold px-8 py-4 rounded-full transition-all duration-200 border border-white/20"
              >
                Explore Menu
              </Link>
            </div>
          </div>

          {/* Right Image */}
          <div className="relative flex items-center justify-center">
            <div className="relative w-full max-w-md lg:max-w-lg">
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-3xl" />
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&h=800&fit=crop"
                alt="Freshly baked pizza with melted cheese and toppings"
                className="relative w-full h-auto rounded-3xl shadow-card object-cover"
                loading="eager"
              />
              {/* Floating badge */}
              <div className="absolute -top-4 -right-4 bg-gold text-dark font-bold px-5 py-3 rounded-2xl shadow-card rotate-6">
                <p className="text-sm">Fresh Daily</p>
                <p className="text-lg font-heading">100%</p>
              </div>
              {/* Decorative elements */}
              <div className="absolute -bottom-6 -left-6 bg-white text-dark font-semibold px-5 py-3 rounded-2xl shadow-card -rotate-3">
                <p className="text-sm">Wood-Fired</p>
                <p className="text-lg font-heading">Authentic Taste</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
