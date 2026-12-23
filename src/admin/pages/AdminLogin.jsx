import { useState, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { Eye, EyeOff, Mail, Lock, UtensilsCrossed } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { ApiError } from '../../services/apiClient';
import LiquidFillLoader from '../components/LiquidFillLoader';
import '../components/liquid-fill.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAdminAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/admin/dashboard';

  // Shared refs so the loader and the auth promise can synchronize:
  // the dashboard only opens when BOTH auth succeeded AND fill hit 100%.
  const progressRef = useRef(0);
  const authRef = useRef({ status: 'idle' }); // idle | pending | success | error

  const navigateIfReady = useCallback(() => {
    if (authRef.current.status === 'success' && progressRef.current >= 100) {
      navigate(from, { replace: true });
    }
  }, [from, navigate]);

  const handleFillComplete = useCallback(() => {
    navigateIfReady();
  }, [navigateIfReady]);

  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm() || isSubmitting) return;

    setIsSubmitting(true);
    progressRef.current = 0;
    authRef.current = { status: 'pending' };

    try {
      // Guard against a hung request so the login button is always restored.
      const timeout = new Promise((_, reject) =>
        setTimeout(
          () => reject(new ApiError('Request timed out. Please try again.', 0, null, 'TIMEOUT')),
          30000
        )
      );
      await Promise.race([login(email, password), timeout]);
      authRef.current.status = 'success';
      // If the fill already reached 100%, go now; otherwise handleFillComplete does.
      navigateIfReady();
    } catch (err) {
      authRef.current.status = 'error';
      if (err instanceof ApiError) {
        setErrors({ form: err.message || 'Login failed. Please try again.' });
      } else {
        setErrors({ form: 'An unexpected error occurred. Please try again.' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark via-dark-light to-dark flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-primary rounded-2xl mb-4 shadow-lg">
            <UtensilsCrossed className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-heading font-bold text-white mb-2">Pizza Point</h1>
          <p className="text-gray-400">Admin Dashboard</p>
        </div>

        {/* Login Card */}
        <div className="relative bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-2xl font-heading font-bold text-dark mb-2">Admin Login</h2>
          <p className="text-gray-600 text-sm mb-6">
            Sign in to manage your pizza shop
          </p>

          {errors.form && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-dark mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${
                    errors.email ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="admin@pizzapoint.com"
                  disabled={isSubmitting}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-dark mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all ${
                    errors.password ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter your password"
                  disabled={isSubmitting}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary-dark text-white font-semibold py-3 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Protected admin area. Unauthorized access is prohibited.
          </p>

          {isSubmitting && (
            <LiquidFillLoader progressRef={progressRef} onComplete={handleFillComplete} />
          )}
        </div>

        {/* Back to website */}
        <div className="text-center mt-6">
          <a
            href="/"
            className="text-gray-400 hover:text-white text-sm transition-colors"
          >
            ← Back to Pizza Point Website
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
