import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useCartStore from '../store/cartStore';
import CartItem from '../components/CartItem';

function Cart() {
  const { items, fetchCart, removeFromCart, isLoading } = useCartStore();
  const total = useCartStore((s) => s.getCartTotal());

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  if (isLoading) {
    return (
      <div className="pt-20 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-2xl font-bold text-surface-100 mb-8">Shopping Cart</h1>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse card p-4 flex gap-4">
                <div className="w-32 h-20 bg-surface-700 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-surface-700 rounded w-3/4" />
                  <div className="h-3 bg-surface-700 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-2xl font-bold text-surface-100 mb-2">Shopping Cart</h1>
        <p className="text-surface-400 text-sm mb-8">{items.length} course{items.length !== 1 ? 's' : ''} in cart</p>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <svg className="w-20 h-20 text-surface-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 100 4 2 2 0 000-4z" />
            </svg>
            <h3 className="text-lg font-semibold text-surface-300 mb-1">Your cart is empty</h3>
            <p className="text-sm text-surface-500 mb-6">Explore our courses and find something to learn!</p>
            <Link to="/catalog" className="btn-primary">
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Cart Items */}
            <div className="flex-1 space-y-3">
              {items.map((item) => (
                <CartItem key={item._id} course={item} onRemove={removeFromCart} />
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:w-80 flex-shrink-0">
              <div className="card p-6 space-y-4 sticky top-24">
                <h3 className="text-lg font-semibold text-surface-100">Order Summary</h3>
                
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between text-surface-400">
                    <span>Subtotal ({items.length} items)</span>
                    <span>₹{total.toLocaleString()}</span>
                  </div>
                  <div className="border-t border-surface-700 pt-3 flex justify-between text-surface-100 font-bold text-base">
                    <span>Total</span>
                    <span className="text-brand-400">₹{total.toLocaleString()}</span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="btn-accent w-full !py-3 text-center block"
                >
                  Proceed to Checkout
                </Link>

                <Link
                  to="/catalog"
                  className="block text-center text-sm text-surface-400 hover:text-surface-200 transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;
