import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { Pizza, Menu as MenuIcon, ShoppingCart, X, Menu } from 'lucide-react';
import { useCart } from '../../hooks/useCart';

const navLinks = [
  { name: 'Home', path: '/' },
  { name: 'Menu', path: '/menu' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const { totalItems, toggleDrawer } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-all duration-300 ${isScrolled ? 'shadow-soft' : 'shadow-none'
        }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center group-hover:bg-primary-dark transition-colors">
              <Pizza className="w-6 h-6 text-gold" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-xl text-dark leading-tight">
                PIZZA <span className="text-primary">POINT</span>
              </span>
              <span className="text-xs text-gray-500 -mt-0.5">Fresh & Delicious</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${location.pathname === link.path
                  ? 'text-primary bg-red-50'
                  : 'text-dark hover:text-primary hover:bg-red-50'
                  }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            {/* Cart button - opens drawer */}
            <button
              onClick={toggleDrawer}
              className="relative p-2 rounded-full hover:bg-red-50 transition-colors"
              aria-label={`View cart, ${totalItems} items`}
            >
              <ShoppingCart className="w-6 h-6 text-dark" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs font-bold rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </button>

            {/* Order Now CTA - Desktop */}
            <Link
              to="/menu"
              className="hidden sm:inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-5 py-2.5 rounded-full transition-all duration-200 shadow-soft hover:shadow-hover"
            >
              <MenuIcon className="w-4 h-4" />
              Order Now
            </Link>

            {/* Mobile menu toggle */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-red-50 transition-colors"
              aria-label="Toggle menu"
            >
              {isOpen ? (
                <X className="w-6 h-6 text-dark" />
              ) : (
                <Menu className="w-6 h-6 text-dark" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`lg:hidden overflow-hidden transition-all duration-300 ${isOpen ? 'max-h-96 pb-4' : 'max-h-0'
            }`}
        >
          <div className="flex flex-col gap-1 pt-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-3 rounded-lg font-medium transition-all duration-200 ${location.pathname === link.path
                  ? 'text-primary bg-red-50'
                  : 'text-dark hover:text-primary hover:bg-red-50'
                  }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/menu"
              className="mt-2 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-5 py-3 rounded-full transition-all duration-200"
            >
              <MenuIcon className="w-4 h-4" />
              Order Now
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
