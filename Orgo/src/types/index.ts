// ============================================
// VARIANT TYPES (MOVE THIS TO TOP)
// ============================================

import { ReactNode } from "react";

export interface Variant {
  id: number;
  variantName: string;
  price: number;
  mrp: number;
  stockQty: number;
  rating: number;
  images: string[];
  productId: number;
}

// ============================================
// USER TYPES
// ============================================

export interface User {
  walletBalance: number;
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
}

// ============================================
// PRODUCT TYPES
// ============================================

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  images: string[];
  category: string;
  unit: string;
  inStock: boolean;
  rating: number;
  reviews: number;
  isFavorite?: boolean; // already mocked
  isFeatured?: boolean; // add this if backend supports it
  tags?: string[];
  defaultVariant: Variant;     // ← IMPORTANT
  variants: Variant[];         // ← IMPORTANT
  
}

// ============================================
// CATEGORY TYPES
// ============================================

export interface Category {
  id: string;
  name: string;
  image: string;
  icon?: string;
  productCount: number;
}

// ============================================
// CART TYPES
// ============================================

export interface CartItem {
  id: string;
  product?: Product;       // optional
  quantity: number;
  name?: string;           // for offers
  price?: number;          // for offers
  isSpecialOffer?: boolean;
  image?: string;
}


export interface Cart {
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
}

// ============================================
// ADDRESS TYPES
// ============================================

export interface Address {
  addressLine: ReactNode;
  id: string;
  type: 'Home' | 'Work' | 'Other';
  name: string;
  phone: string;
  address: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

// ============================================
// ORDER TYPES
// ============================================

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'processing' 
  | 'shipped' 
  | 'delivered' 
  | 'cancelled';

export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
  unit: string;
}

export interface Order {
  customerName: ReactNode;
  address: ReactNode;
  city: ReactNode;
  zipCode: ReactNode;
  paymentStatus: string;
  orderDate: string | number | Date;
  // totalAmount: ReactNode;
   totalAmount: number;  // FIXED
  orderId: string;
  id: string;
  orderNumber: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  deliveryAddress: Address;
  paymentMethod: string;
  estimatedDelivery?: string;
}

// ============================================
// BANNER TYPES
// ============================================

export interface Banner {
  id: string;
  image: string;
  title?: string;
  subtitle?: string;
  link?: string;
  redirectTo: number;
}

// ============================================
// NAVIGATION TYPES
// ============================================

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  OTPVerification: { phone: string };
  Main: undefined;
  ProductDetail: { productId: string };
  ProductList: { categoryId: string; categoryName: string };
  Search: undefined;
  Cart: undefined;
  Checkout: undefined;
  OrderDetail: { orderId: string };
  Address: undefined;
  Wishlist: undefined;
   // ✅ ADD THIS
  OrderSuccess: { amount: number; paymentId: string };
};

export type TabParamList = {
  Home: undefined;
  Categories: undefined;
  Orders: undefined;
  Profile: undefined;
};
