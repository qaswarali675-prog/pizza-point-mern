import { Link } from 'react-router';
import { Home as HomeIcon, ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="py-20 lg:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 className="text-8xl lg:text-9xl font-heading font-bold text-primary mb-4">404</h1>
        <h2 className="text-2xl lg:text-3xl font-heading font-bold mb-4">
          Page Not Found
        </h2>
        <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
          Oops! The page you're looking for doesn't exist. It might have been moved or deleted.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-dark text-white font-semibold px-8 py-4 rounded-full transition-all duration-200"
          >
            <HomeIcon className="w-5 h-5" />
            Go Home
          </Link>
          <Link
            to="/menu"
            className="inline-flex items-center justify-center gap-2 bg-white border-2 border-primary text-primary hover:bg-red-50 font-semibold px-8 py-4 rounded-full transition-all duration-200"
          >
            <ArrowLeft className="w-5 h-5" />
            View Menu
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
