import { Flame, Bike, Phone } from 'lucide-react';

const AnnouncementBar = () => {
  return (
    <div className="bg-primary text-white text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-10">
          {/* Left side - mobile hidden items */}
          <div className="flex items-center gap-6">
            <div className="hidden sm:flex items-center gap-2">
              <Flame className="w-4 h-4 text-gold" />
              <span className="font-medium">Freshly Prepared Food</span>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <Bike className="w-4 h-4 text-gold" />
              <span className="font-medium">Delivery & Takeaway</span>
            </div>
          </div>

          {/* Right side - contact */}
          <div className="flex items-center gap-2 ml-auto">
            <Phone className="w-4 h-4 text-gold" />
            <a
              href="tel:+1234567890"
              className="font-semibold hover:text-gold transition-colors"
            >
              +1 (234) 567-890
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnnouncementBar;
