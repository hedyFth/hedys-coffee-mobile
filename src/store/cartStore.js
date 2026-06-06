import {create} from 'zustand';

const DELIVERY_FEE = 5;

export const useCartStore = create((set, get) => ({
  items: [],

  addItem: (product, notes = '', qty = 1) => {
    const existing = get().items.find(i => i.productId === product._id);
    if (existing) {
      set(s => ({
        items: s.items.map(i =>
          i.productId === product._id
            ? {...i, qty: i.qty + qty, ...(notes !== '' ? {notes} : {})}
            : i,
        ),
      }));
    } else {
      set(s => ({
        items: [
          ...s.items,
          {
            productId: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            qty,
            notes,
          },
        ],
      }));
    }
  },

  removeItem: productId =>
    set(s => ({items: s.items.filter(i => i.productId !== productId)})),

  updateQty: (productId, qty) => {
    if (qty <= 0) {
      get().removeItem(productId);
      return;
    }
    set(s => ({
      items: s.items.map(i =>
        i.productId === productId ? {...i, qty} : i,
      ),
    }));
  },

  clearCart: () => set({items: []}),

  getSubtotal: () => get().items.reduce((s, i) => s + i.price * i.qty, 0),
  getTotalItems: () => get().items.reduce((s, i) => s + i.qty, 0),
  getDeliveryFee: () => DELIVERY_FEE,
}));
