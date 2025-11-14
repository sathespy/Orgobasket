import axiosInstance from "./axiosInstance";
import {
  DUMMY_USER,
  DUMMY_CATEGORIES,
  DUMMY_PRODUCTS,
  DUMMY_BANNERS,
  DUMMY_ADDRESSES,
  DUMMY_ORDERS,
} from './dummyData';
import { Product, Category, Order, Address, User, CartItem,Variant } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';


// ✅ FIXED delay function
const delay = (ms: number = 1000) =>
  new Promise<void>(resolve => setTimeout(() => resolve(), ms));

// Storage Keys
const STORAGE_KEYS = {
  USER: '@user',
  TOKEN: '@token',
  CART: '@cart',
  WISHLIST: '@wishlist',
};

class ApiClient {
  // ============================================
  // AUTHENTICATION
  // ============================================
  
  async login(phone: string): Promise<{ success: boolean; message: string }> {
    await delay(1500);
    // Test phone numbers
    if (phone === '+919999999999' || phone === '+911234567890') {
      return { success: true, message: 'OTP sent successfully' };
    }
    return { success: false, message: 'Invalid phone number' };
  }

  async verifyOTP(phone: string, otp: string): Promise<{ success: boolean; token?: string; user?: User }> {
    await delay(1000);
    // Test OTP: 123456
    if (otp === '123456') {
      const token = 'dummy_token_' + Date.now();
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(DUMMY_USER));
      return { success: true, token, user: DUMMY_USER };
    }
    return { success: false };
  }

  async logout(): Promise<void> {
    await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER]);
  }

  async getCurrentUser(): Promise<User | null> {
    const userStr = await AsyncStorage.getItem(STORAGE_KEYS.USER);
    return userStr ? JSON.parse(userStr) : null;
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.TOKEN);
    return !!token;
  }

  // ============================================
  // PRODUCTS
  // ============================================
   // ✅ Get all products (paged)
  async getAllProducts(page: number = 0, size: number = 20): Promise<Product[]> {
    const res = await axiosInstance.get(`/api/products/all?page=${page}&size=${size}`);
    console.log("📦 getAllProducts Response:", res.data);          // full backend response
  console.log("📦 getAllProducts Content:", res.data.content);    // only product list
    return res.data.content; // backend returns {content: []}
  }

  // ✅ Get product by ID
  async getProductById(id: number): Promise<Product> {
    const res = await axiosInstance.get(`/api/products/${id}`);
    console.log(`🔍 getProductById (${id}) Response:`, res.data);   // product detail

    return res.data;
  }

  // ✅ Get products by category
  async getProductsByCategory(categoryId: number, page: number = 0, size: number = 20): Promise<Product[]> {
    const res = await axiosInstance.get(`/api/products/category/${categoryId}?page=${page}&size=${size}`);
    return res.data.content;
  }

  // ✅ Search products
  async searchProducts(query: string): Promise<Product[]> {
    const res = await axiosInstance.get(`/api/products/search?query=${query}`);
    return res.data;
  }

  // ✅ Featured products (temporary: using /all)
  async getFeaturedProducts(): Promise<Product[]> {
    const res = await axiosInstance.get(`/api/products/all?page=0&size=20`);
    return res.data.content;
  }

  // ============================================
  // VARIENTS
  // ============================================
  
  // ✅ Get all variants of a product
  async getVariants(productId: number): Promise<Variant[]> {
    const res = await axiosInstance.get(`/api/products/variants/${productId}`);
    return res.data;
  }

  // ✅ Get variant by id
  async getVariant(variantId: number): Promise<Variant> {
    const res = await axiosInstance.get(`/api/products/variant/${variantId}`);
    return res.data;
  }

  // ✅ Check stock
  async checkStock(variantId: number, quantity: number): Promise<boolean> {
    const res = await axiosInstance.get(`/api/products/variant/${variantId}/stock?quantity=${quantity}`);
    return res.data;
  }

  // ✅ Reduce stock
  async reduceStock(variantId: number, quantity: number): Promise<void> {
    await axiosInstance.post(`/api/products/variant/${variantId}/reduce-stock?quantity=${quantity}`);
  }

  // ============================================
  // CATEGORIES
  // ============================================
  
  async getCategories(): Promise<Category[]> {
  try {
    const response = await axiosInstance.get("api/categories");   // because baseURL already has /api
    console.log("Fetched Categories:", response.data);
    return response.data;
  } catch (error) {
    console.log("Error fetching categories:", error);
    return [];
  }
}

async getCategoryById(id: string): Promise<Category | null> {
  try {
    const response = await axiosInstance.get(`/categories/${id}`);
    return response.data;
  } catch (error) {
    console.log("Error fetching category:", error);
    return null;
  }
}


  // ============================================
  // BANNERS
  // ============================================
  
  async getBanners(): Promise<any[]> {
  try {
    const response = await axiosInstance.get("/banners");
    console.log("????????????????????????????",response.data)
    return response.data;
  } catch (error) {
    console.log("Error fetching banners:", error);
    return [];
  }
}


  // ============================================
  // SHOPPING CART
  // ============================================
  
  async getCart(): Promise<CartItem[]> {
    const cartStr = await AsyncStorage.getItem(STORAGE_KEYS.CART);
    return cartStr ? JSON.parse(cartStr) : [];
  }

  async addToCart(productId: string, quantity: number = 1): Promise<CartItem[]> {
    await delay(300);
    const cart = await this.getCart();
    const product = DUMMY_PRODUCTS.find(p => p.id === productId);
    
    if (!product) throw new Error('Product not found');

    const existingItem = cart.find(item => item.product.id === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({ id: Date.now().toString(), product, quantity });
    }

    await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    return cart;
  }

  async updateCartItem(itemId: string, quantity: number): Promise<CartItem[]> {
    await delay(300);
    const cart = await this.getCart();
    const item = cart.find(i => i.id === itemId);
    
    if (item) {
      if (quantity <= 0) {
        const updatedCart = cart.filter(i => i.id !== itemId);
        await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updatedCart));
        return updatedCart;
      }
      item.quantity = quantity;
      await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    }
    
    return cart;
  }

  async removeFromCart(itemId: string): Promise<CartItem[]> {
    await delay(300);
    const cart = await this.getCart();
    const updatedCart = cart.filter(item => item.id !== itemId);
    await AsyncStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(updatedCart));
    return updatedCart;
  }

  async clearCart(): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_KEYS.CART);
  }

  // ============================================
  // WISHLIST
  // ============================================
  
  async getWishlist(): Promise<Product[]> {
    const wishlistStr = await AsyncStorage.getItem(STORAGE_KEYS.WISHLIST);
    return wishlistStr ? JSON.parse(wishlistStr) : [];
  }

  async toggleWishlist(productId: string): Promise<Product[]> {
    await delay(300);
    const wishlist = await this.getWishlist();
    const product = DUMMY_PRODUCTS.find(p => p.id === productId);
    
    if (!product) throw new Error('Product not found');

    const index = wishlist.findIndex(p => p.id === productId);
    
    if (index > -1) {
      wishlist.splice(index, 1);
    } else {
      wishlist.push(product);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(wishlist));
    return wishlist;
  }

  async isInWishlist(productId: string): Promise<boolean> {
    const wishlist = await this.getWishlist();
    return wishlist.some(p => p.id === productId);
  }

  // ============================================
  // ORDERS
  // ============================================
  
  async getOrders(): Promise<Order[]> {
    await delay(800);
    return DUMMY_ORDERS;
  }

  async getOrderById(id: string): Promise<Order | null> {
    await delay(500);
    return DUMMY_ORDERS.find(o => o.id === id) || null;
  }

  async createOrder(orderData: any): Promise<Order> {
    await delay(1000);
    const newOrder: Order = {
      id: Date.now().toString(),
      orderNumber: 'ORG' + Date.now(),
      date: new Date().toISOString(),
      status: 'pending',
      items: orderData.items,
      subtotal: orderData.subtotal,
      deliveryFee: orderData.deliveryFee,
      discount: orderData.discount,
      total: orderData.total,
      deliveryAddress: orderData.deliveryAddress,
      paymentMethod: orderData.paymentMethod,
      estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    };
    
    // Clear cart after order
    await this.clearCart();
    
    return newOrder;
  }

  // ============================================
  // ADDRESSES
  // ============================================
  
  async getAddresses(): Promise<Address[]> {
    await delay(500);
    return DUMMY_ADDRESSES;
  }

  async addAddress(address: Omit<Address, 'id'>): Promise<Address> {
    await delay(500);
    const newAddress: Address = {
      ...address,
      id: Date.now().toString(),
    };
    return newAddress;
  }

  async updateAddress(id: string, address: Partial<Address>): Promise<Address> {
    await delay(500);
    const existing = DUMMY_ADDRESSES.find(a => a.id === id);
    if (!existing) throw new Error('Address not found');
    return { ...existing, ...address };
  }

  async deleteAddress(id: string): Promise<void> {
    await delay(500);
  }

  async setDefaultAddress(id: string): Promise<Address[]> {
    await delay(300);
    return DUMMY_ADDRESSES.map(addr => ({
      ...addr,
      isDefault: addr.id === id,
    }));
  }

  // ============================================
  // USER PROFILE
  // ============================================
  
  async updateProfile(userData: Partial<User>): Promise<User> {
    await delay(500);
    const updatedUser = { ...DUMMY_USER, ...userData };
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    return updatedUser;
  }
}

export default new ApiClient();

function res(): void {
  throw new Error('Function not implemented.');
}
