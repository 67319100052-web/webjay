'use client';

import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';

// This is a simplified type for the purpose of the cart.
// It matches the structure of menu items in `restaurant-data.ts`.
export type Dish = {
  id: string | number;
  name: string;
  description: string;
  price: number;
  imageId: string;
  imageUrl?: string;
  restaurantId: string;
};

export type CartItem = Dish & {
  quantity: number;
};

interface RestaurantInfo {
  id: string;
  name: string;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: Dish, restaurant: RestaurantInfo) => void;
  removeFromCart: (itemId: string | number) => void;
  updateQuantity: (itemId: string | number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  toggleCart: () => void;
  setCartOpen: (isOpen: boolean) => void;
  restaurantInfo: RestaurantInfo | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo | null>(null);
  const { toast } = useToast();

  const addToCart = (item: Dish, restaurant: RestaurantInfo) => {
    if (restaurantInfo && restaurantInfo.id !== restaurant.id) {
        setCartItems([{ ...item, quantity: 1 }]);
        setRestaurantInfo(restaurant);
        toast({
            title: "เริ่มต้นตะกร้าใหม่",
            description: `สินค้าในตะกร้าเดิมถูกล้างแล้ว ตอนนี้คุณกำลังสั่งอาหารจากร้าน ${restaurant.name}`,
            variant: "default",
        });
    } else {
        if (!restaurantInfo) {
            setRestaurantInfo(restaurant);
        }
        setCartItems(prevItems => {
          const existingItem = prevItems.find(i => i.id === item.id);
          if (existingItem) {
            return prevItems.map(i =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            );
          }
          return [...prevItems, { ...item, quantity: 1 }];
        });
        toast({
          title: "เพิ่มลงในตะกร้าแล้ว",
          description: `${item.name} ได้ถูกเพิ่มลงในตะกร้าของคุณ`,
        });
    }
    setIsCartOpen(true);
  };

  const removeFromCart = (itemId: string | number) => {
    setCartItems(prevItems => {
        const newItems = prevItems.filter(item => item.id !== itemId);
        if (newItems.length === 0) {
            setRestaurantInfo(null);
        }
        return newItems;
    });
  };

  const updateQuantity = (itemId: string | number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
    } else {
      setCartItems(prevItems =>
        prevItems.map(item =>
          item.id === itemId ? { ...item, quantity } : item
        )
      );
    }
  };

  const clearCart = () => {
    setCartItems([]);
    setRestaurantInfo(null);
  };

  const toggleCart = () => {
    setIsCartOpen(prev => !prev);
  }

  const cartCount = useMemo(() => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  }, [cartItems]);

  const cartTotal = useMemo(() => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0);
  }, [cartItems]);

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    cartCount,
    cartTotal,
    isCartOpen,
    toggleCart,
    setCartOpen: setIsCartOpen,
    restaurantInfo,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
