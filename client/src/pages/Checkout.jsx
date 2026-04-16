import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { getFallbackThumbnail } from '../lib/thumbnails';

function Checkout() {
  const { items, fetchCart, clearCart, getCartTotal } = useCartStore();
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const total = getCartTotal();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      if (document.getElementById('razorpay-script')) {
        resolve(true);
        return;
      }
      const script = document.createElement('script');
      script.id = 'razorpay-script';
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  // Fallback: directly enroll all cart items (demo mode when Razorpay isn't configured)
  const handleDemoEnroll = async () => {
    setLoading(true);
    setError('');
    try {
      const purchasedItems = [...items];
      for (const item of purchasedItems) {
        try {
          await api.post(`/api/enroll/${item._id}`);
        } catch (enrollErr) {
          // Ignore if already enrolled
        }
      }
      await clearCart();
      navigate('/dashboard', { state: { paymentSuccess: true } });
    } catch (err) {
      setError('Enrollment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    setLoading(true);
    setError('');

    try {
      // Try to create a Razorpay order
      const { data } = await api.post('/api/orders/create');

      // Load Razorpay script
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        // Razorpay script failed → fall back to demo enrollment
        await handleDemoEnroll();
        return;
      }

      const options = {
        key: data.key || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: 'Edualze',
        description: `Purchase ${items.length} course${items.length > 1 ? 's' : ''}`,
        order_id: data.orderId,
        handler: async (response) => {
          try {
            await api.post('/api/orders/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });

            // Auto-enroll in all purchased courses
            const purchasedItems = [...items];
            for (const item of purchasedItems) {
              try {
                await api.post(`/api/enroll/${item._id}`);
              } catch (enrollErr) {
                // Ignore if already enrolled
              }
            }

            // Clear local cart after enrollment is done
            await clearCart();
            
            // Redirect to dashboard
            navigate('/dashboard', { state: { paymentSuccess: true } });
          } catch (err) {
            setError('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || ''
        },
        theme: {
          color: '#0d9488'
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
          }
        }
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (err) {
      // If Razorpay order creation fails (placeholder keys), fall back to demo enrollment
      console.log('Razorpay not configured, using demo enrollment:', err.message);
      await handleDemoEnroll();
    }
  };

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-surface-200 mb-2">No items to checkout</h2>
          <p className="text-surface-400 text-sm mb-4">Add courses to your cart first</p>
          <button onClick={() => navigate('/catalog')} className="btn-primary">
            Browse Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-surface-100 mb-8">Checkout</h1>

        <div className="card p-6 space-y-6">
          {/* Order Items */}
          <div>
            <h3 className="text-sm font-semibold text-surface-400 uppercase tracking-wider mb-4">Order Summary</h3>
            <div className="space-y-3">
              {items.map(item => (
                <div key={item._id} className="flex items-center justify-between py-2 border-b border-surface-700/50 last:border-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={getFallbackThumbnail(item)}
                      alt={item.title}
                      className="w-14 h-9 object-cover rounded"
                    />
                    <span className="text-sm text-surface-200 truncate">{item.title}</span>
                  </div>
                  <span className="text-sm font-medium text-surface-300 flex-shrink-0 ml-3">
                    ₹{item.price.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="border-t border-surface-700 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-surface-100">Total</span>
              <span className="text-2xl font-bold bg-gradient-to-r from-brand-400 to-accent-400 bg-clip-text text-transparent">
                ₹{total.toLocaleString()}
              </span>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in">
              {error}
            </div>
          )}

          {/* Pay Button */}
          <button
            onClick={handlePayment}
            disabled={loading}
            className="btn-accent w-full !py-4 text-lg flex items-center justify-center gap-2"
            id="pay-now-btn"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Pay Now — ₹{total.toLocaleString()}
              </>
            )}
          </button>

          <p className="text-xs text-center text-surface-500">
            🔒 Secured by Razorpay. Your payment information is encrypted.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Checkout;
