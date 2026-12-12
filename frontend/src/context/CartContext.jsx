import React, { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext();
const STORAGE_KEY = 'aizen-cart';

const loadCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch { return []; }
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart);
  const [lastAdded, setLastAdded] = useState(null);

  // Keep the cart after refresh / closing the tab
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}
  }, [cart]);

  // addToCart accepts optional selectedVariant: { ml, price } and quantity
  const addToCart = (product, selectedVariant = null, quantity = 1) => {
    const cartKey = selectedVariant ? `${product.id}-${selectedVariant.ml}` : `${product.id}`;
    const itemPrice = selectedVariant ? parseFloat(selectedVariant.price) : parseFloat(product.price);

    setCart(prev => {
      const existing = prev.find(item => item.cartKey === cartKey);
      if (existing) {
        return prev.map(item => item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item);
      }
      return [...prev, {
        id: product.id,
        name: product.name,
        category: product.category,
        image_url: product.image_url,
        cartKey,
        price: itemPrice,
        variant_ml: selectedVariant ? selectedVariant.ml : null,
        quantity,
      }];
    });
    setLastAdded({ name: product.name, at: Date.now() });
  };

  const removeFromCart = (cartKey) => setCart(prev => prev.filter(item => item.cartKey !== cartKey));

  const updateQuantity = (cartKey, quantity) => {
    if (quantity <= 0) return removeFromCart(cartKey);
    setCart(prev => prev.map(item => item.cartKey === cartKey ? { ...item, quantity } : item));
  };

  const clearCart = () => setCart([]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, lastAdded }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
