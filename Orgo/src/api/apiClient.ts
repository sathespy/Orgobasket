import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from './axiosInstance';
import { Address, CartItem, Order, Product, User } from '../types';

const apiClient = {
  // --- Authentication ---
  async login(phone: string): Promise<{ success: boolean; message: string }> {
    const response = await axiosInstance.post('/api/auth/send-otp', { phone });
    return response.data;
  },

  async verifyOTP(
    identifier: string, // Can be phone or email
    otp: string
  ): Promise<{ success: boolean; message: string; data?: any }> {
    const response = await axiosInstance.post('/api/auth/verify-otp', {
      emailOrPhone: identifier,
      otp,
    });
    return response.data;
  },

  async register(formData: any): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      console.log('--- Sending Registration Data to Backend ---', JSON.stringify(formData, null, 2));
      const response = await axiosInstance.post('/api/auth/register', formData);
      console.log('--- Received Registration Response from Backend ---', JSON.stringify(response.data, null, 2));
      return response.data;
    } catch (error: any) {
      console.error('--- Registration API Error ---', error.response?.data || error.message);
      throw error;
    }
  },

  async logout(): Promise<void> {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem('token');
    return !!token;
  },

  // --- User ---
  async getCurrentUser(): Promise<User | null> {
    try {
      const userJson = await AsyncStorage.getItem('user');
      if (!userJson) return null;
      const user = JSON.parse(userJson);
      const response = await axiosInstance.get(`/api/auth/userdata/${user.id.userId}`);
      return response.data.user || response.data.data?.user || response.data;
    } catch (error) {
      console.error("Failed to get current user", error);
      return null;
    }
  },

  async addWalletBonus(userId: string): Promise<any> {
    return await axiosInstance.put(`/api/user/${userId}/wallet?amount=100`);
  },

  async createRazorpayOrder(amount: number): Promise<any> {
    const response = await axiosInstance.post(`/api/payment/razorpay-order?amount=${amount}`);
    return response.data;
  },

  // --- Data Fetching ---
  async getBanners(): Promise<any[]> {
    const response = await axiosInstance.get('/api/banners');
    return response.data.data;
  },

  async getCategories(): Promise<any[]> {
    const response = await axiosInstance.get('/api/categories');
    return response.data.data;
  },

  async getProducts(categoryId?: string): Promise<Product[]> {
    const url = categoryId ? `/api/products/category/${categoryId}` : '/api/products';
    const response = await axiosInstance.get(url);
    // Mocking isFavorite for demonstration
    return response.data.data.map((p: Product) => ({ ...p, isFavorite: Math.random() > 0.8 }));
  },

  async getFeaturedProducts(): Promise<Product[]> {
    const response = await axiosInstance.get('/api/products/featured');
    return response.data.data.map((p: Product) => ({ ...p, isFavorite: Math.random() > 0.8 }));
  },

  async getProductById(id: string): Promise<Product> {
    const response = await axiosInstance.get(`/api/products/${id}`);
    return response.data.data;
  },

  async searchProducts(query: string): Promise<Product[]> {
    const response = await axiosInstance.get(`/api/products/search?q=${query}`);
    return response.data.data;
  },

  // --- Wishlist ---
  async getWishlist(): Promise<Product[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];
    const response = await axiosInstance.get(`/api/user/${user.id}/wishlist`);
    return response.data || [];
  },

  async isInWishlist(productId: string): Promise<boolean> {
    const wishlist = await this.getWishlist();
    return wishlist.some(p => p.id === productId);
  },

  async toggleWishlist(productId: string): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) return;
    await axiosInstance.post(`/api/user/${user.id}/wishlist/toggle`, { productId });
  },

  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    console.log(`Adding product ${productId} (qty: ${quantity}) to cart.`);
    // Implement actual API call
  },

  async updateCartItem(itemId: string, quantity: number): Promise<CartItem[]> {
    console.log(`Updating item ${itemId} to quantity ${quantity}.`);
    // Implement actual API call
    return [];
  },

  async removeFromCart(itemId: string): Promise<CartItem[]> {
    console.log(`Removing item ${itemId} from cart.`);
    // Implement actual API call
    return [];
  },

  // --- Orders ---
  async getOrders(): Promise<Order[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];
    const response = await axiosInstance.get(`/api/user/${user.id}/orders`);
    return response.data || [];
  },

  async getOrderById(orderId: string): Promise<Order> {
    const response = await axiosInstance.get(`/api/orders/${orderId}`);
    return response.data;
  },

  async createOrder(orderData: any): Promise<void> {
    await axiosInstance.post('/api/orders', orderData);
  },

  // --- Addresses ---
  async getAddresses(): Promise<Address[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];
    const response = await axiosInstance.get(`/api/user/${user.id}/addresses`);
    return response.data || [];
  },

  // --- Cart ---
  async getCart(): Promise<CartItem[]> {
    // This should be an API call in a real app
    const cartJson = await AsyncStorage.getItem('cart');
    return cartJson ? JSON.parse(cartJson) : [];
  },
};

export default apiClient;

/**
 * This is a new login function that replaces the old OTP-based one.
 * It stores the token and user data upon successful login.
 */
export const loginWithPassword = async (emailOrPhone: string, password: string) => {
  const payload = { emailOrPhone, password };
  try {
    console.log('--- Sending Login Data to Backend ---', JSON.stringify(payload, null, 2));
    const response = await axiosInstance.post('/api/auth/login', payload);
    console.log('--- Received Login Response from Backend ---', JSON.stringify(response.data, null, 2));

    if (response.data.success) {
      const { token, data, name } = response.data;
      const userData = { id: data, name };
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
    }
    return response.data;
  } catch (error: any) {
    console.error('--- Login API Error ---', error.response?.data || error.message);
    throw error;
  }
};

export const updateProfile = async (userId: string, profileData: Partial<User>) => {
  const response = await axiosInstance.put(`/api/auth/profile/${userId}`, profileData);
  return response.data;
};

export const changePassword = async (userId: string, oldPassword: string, newPassword: string) => {
  const response = await axiosInstance.put(`/api/auth/password/${userId}`, { oldPassword, newPassword });
  return response.data;
};

export const saveAddress = async (userId: string, addressData: Address) => {
  // Use POST for new address (no ID), PUT for existing (with ID)
  const method = addressData.id ? 'put' : 'post';
  const url = addressData.id ? `/api/user/${userId}/address/${addressData.id}` : `/api/user/${userId}/address`; // Corrected URL
  const response = await axiosInstance[method](url, addressData);
  return response.data;
};

export const deleteAddress = async (userId: string, addressId: string) => {
  const response = await axiosInstance.delete(`/api/user/${userId}/address/${addressId}`);
  return response.data;
};

export const addMoneyToWallet = async (verificationPayload: any) => {
  const response = await axiosInstance.post(`/api/payment/wallet/add`, verificationPayload);
  return response.data;
};