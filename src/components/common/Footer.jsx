import { Link } from 'react-router';
import { Pizza, Phone, Mail, MapPin, Clock, Globe, Share2, MessageCircle, AtSign, Bike, ShoppingBag } from 'lucide-react';
import { useShopSettings } from '../../context/ShopSettingsContext';
import { formatCurrency } from '../../utils/formatCurrency';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { settings } = useShopSettings();
  const shopName = settings.shopName || 'Pizza Point';

  return (
    <footer className="bg-dark text-white">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                <Pizza className="w-6 h-6 text-gold" />
              </div>
              <span className="font-heading font-bold text-xl">
                {shopName.toUpperCase().split(' ')[0]}{' '}
                <span className="text-primary">{shopName.toUpperCase().split(' ').slice(1).join(' ') || 'POINT'}</span>
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Fresh pizza, burgers, and deals — order online for delivery or takeaway.
            </p>
            <div className="flex items-center gap-3">
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-dark-light flex items-center justify-center hover:bg-primary transition-colors"
                aria-label="Website"
              >
                <Globe className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-dark-light flex items-center justify-center hover:bg-primary transition-colors"
                aria-label="Share"
              >
                <Share2 className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-dark-light flex items-center justify-center hover:bg-primary transition-colors"
                aria-label="Message"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-9 h-9 rounded-full bg-dark-light flex items-center justify-center hover:bg-primary transition-colors"
                aria-label="Social"
              >
                <AtSign className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4 text-white">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {[
                { name: 'Home', path: '/' },
                { name: 'Our Menu', path: '/menu' },
                { name: 'Special Deals', path: '/deals' },
                { name: 'About Us', path: '/about' },
                { name: 'Contact', path: '/contact' },
                { name: 'Cart', path: '/cart' },
              ].map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-gold transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4 text-white">
              Contact Us
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-gray-400 text-sm whitespace-pre-line">
                  {settings.address || 'Address available on request'}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary flex-shrink-0" />
                {settings.contactPhone ? (
                  <a
                    href={`tel:${settings.contactPhone.replace(/[^+\d]/g, '')}`}
                    className="text-gray-400 hover:text-gold transition-colors text-sm"
                  >
                    {settings.contactPhone}
                  </a>
                ) : (
                  <span className="text-gray-400 text-sm">Phone not set</span>
                )}
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary flex-shrink-0" />
                {settings.email ? (
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-gray-400 hover:text-gold transition-colors text-sm"
                  >
                    {settings.email}
                  </a>
                ) : (
                  <span className="text-gray-400 text-sm">Email not set</span>
                )}
              </li>
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h3 className="font-heading font-semibold text-lg mb-4 text-white">
              Opening Hours
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-primary flex-shrink-0" />
                <p className="text-gray-400 text-sm whitespace-pre-line">
                  {settings.openingHours || 'Please contact us for opening hours'}
                </p>
              </li>
            </ul>
            <div className="mt-6 p-4 bg-dark-light rounded-xl">
              {settings.deliveryEnabled !== false ? (
                <>
                  <p className="text-gold font-semibold text-sm mb-1 flex items-center gap-2">
                    <Bike className="w-4 h-4" /> Home Delivery
                  </p>
                  <p className="text-gray-400 text-xs">
                    {settings.deliveryCharges === 0
                      ? 'Free delivery on eligible orders'
                      : `${formatCurrency(settings.deliveryCharges)} delivery charge`}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-gold font-semibold text-sm mb-1 flex items-center gap-2">
                    <ShoppingBag className="w-4 h-4" /> Takeaway Available
                  </p>
                  <p className="text-gray-400 text-xs">Collect your order from the shop</p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-dark-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 text-sm">
              &copy; {currentYear} {shopName}. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <Link to="/" className="text-gray-500 hover:text-gold text-sm transition-colors">
                Privacy Policy
              </Link>
              <Link to="/" className="text-gray-500 hover:text-gold text-sm transition-colors">
                Terms of Service
              </Link>
              <Link to="/admin/login" className="text-gray-500 hover:text-gold text-sm transition-colors">
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
