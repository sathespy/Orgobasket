import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from './axiosInstance';
import { Address, CartItem, Order, Product, User } from '../types';

const delay = (ms: number) => new Promise(res => setTimeout(() => res(null), ms));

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

  async getSpecialOffers(): Promise<any[]> {
    const response = await axiosInstance.get('/api/special-offers/active/light');
    return response.data || [];
  },

  async claimSpecialOffer(offerId: number): Promise<any> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("User not authenticated");
    return await axiosInstance.post(`/api/cart/add-offer/${user.id}/${offerId}`);
  },

  async searchProducts(query: string): Promise<Product[]> {
    const response = await axiosInstance.get(`/api/products/search?q=${query}`);
    return response.data.data;
  },

  async toggleWishlist(productId: string): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) return;
    await axiosInstance.post(`/api/user/${user.id}/wishlist/toggle`, { productId });
  },

  async getWishlist(): Promise<Product[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];
    const response = await axiosInstance.get(`/api/user/${user.id}/wishlist`);
    return response.data || [];
  },

  async addToCart(productId: string, quantity: number = 1): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("User not authenticated");
    const payload = {
      userId: user.id,
      productId,
      quantity,
    };
    await axiosInstance.post('/api/cart/add', payload);
  },

  async updateCartItem(cartItemId: string, quantity: number): Promise<void> {
    await axiosInstance.put(`/api/cart/update/${cartItemId}?quantity=${quantity}`);
  },

  async removeFromCart(cartItemId: string): Promise<void> {
    await axiosInstance.delete(`/api/cart/remove/${cartItemId}`);
  },

  async clearCart(): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("User not authenticated");
    await axiosInstance.delete(`/api/cart/clear/${user.id}`);
  },

  async getCart(): Promise<CartItem[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];
    const response = await axiosInstance.get(`/api/cart/${user.id}`);
    return response.data || [];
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
};

export default apiClient;

export const loginWithPassword = async (emailOrPhone: string, password: string) => {
  const payload = { emailOrPhone, password };
  try {
    console.log('--- Sending Login Data to Backend ---', JSON.stringify(payload, null, 2));
    const response = await axiosInstance.post('/api/auth/login', payload);
    console.log('--- Received Login Response from Backend ---', JSON.stringify(response.data, null, 2));

    if (response.data.success) {
      const { token, data: userId, name } = response.data;
      // Consistent shape: user.id is primitive id
      const userData = { id: userId, name };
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