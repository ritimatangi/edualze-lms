import { create } from 'zustand';
import api from '../lib/api';

const useCartStore = create((set, get) => ({
  items: [],
  isLoading: false,

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const res = await api.get('/api/cart');
      set({ items: res.data.cart, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
    }
  },

  addToCart: async (courseId) => {
    try {
      const res = await api.post(`/api/cart/${courseId}`);
      set({ items: res.data.cart });
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Failed to add to cart' };
    }
  },

  removeFromCart: async (courseId) => {
    try {
      const res = await api.delete(`/api/cart/${courseId}`);
      set({ items: res.data.cart });
    } catch (err) {
      console.error('Remove from cart error:', err);
    }
  },

  clearCart: async () => {
    try {
      await api.delete('/api/cart');
      set({ items: [] });
    } catch (err) {
      console.error('Clear cart error:', err);
    }
  },

  getCartTotal: () => {
    return get().items.reduce((sum, item) => sum + (item.price || 0), 0);
  },

  getCartCount: () => {
    return get().items.length;
  }
}));

export default useCartStore;
