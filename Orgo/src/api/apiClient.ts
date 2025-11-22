import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from './axiosInstance';
import { Address, CartItem, Order, Product, User } from '../types';


const delay = (ms: number) => new Promise(res => setTimeout(() => res(null), ms));


const apiClient = {
  // --- Authentication ---
  async login(phone: string): Promise<{ success: boolean; message: string }> {
    console.log('🚀 Calling API: login', { phone });
    const response = await axiosInstance.post('/api/auth/send-otp', { phone });
    console.log('✅ API Response: login', response.data);
    return response.data;
  },


  async verifyOTP(
    identifier: string, // Can be phone or email
    otp: string
  ): Promise<{ success: boolean; message: string; data?: any }> {
    console.log('🚀 Calling API: verifyOTP', { identifier });
    const response = await axiosInstance.post('/api/auth/verify-otp', {
      emailOrPhone: identifier,
      otp,
    });
    console.log('✅ API Response: verifyOTP', response.data);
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
// async getCurrentUser(): Promise<User | null> {
//     console.log('🚀 Calling API: getCurrentUser (FORCED USER ID 1 FOR TESTING)');
//     try {
//       // Hardcoding user ID to 1 for testing purposes as requested.
//       // const userId = 1;
//       const response = await axiosInstance.get(`/api/auth/userdata/${userId}`);
//       console.log('✅ API Response: getCurrentUser', response.data);
//       return response.data.user || response.data.data?.user || response.data;
//     } catch (error) {
//       console.error('Failed to get current user (FORCED USER ID 1)', error);
//       return null;
//     }
//   },    

async getCurrentUser(): Promise<User | null> {
  try {
    const storedUserId = await AsyncStorage.getItem("userId");
    const token = await AsyncStorage.getItem("token");

    if (!storedUserId || !token) return null;

    const response = await axiosInstance.get(
      `/api/auth/userdata/${storedUserId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );

    return response.data.user || response.data;
  } catch (error) {
    console.error('Failed to get current user', error);
    return null;
  }
},


  async addWalletBonus(userId: string): Promise<any> {
    console.log('🚀 Calling API: addWalletBonus', { userId });
    const response = await axiosInstance.put(`/api/user/${userId}/wallet?amount=100`);
    console.log('✅ API Response: addWalletBonus', response.data);
    return response.data;
  },


  // async createRazorpayOrder(amount: number): Promise<any> {
  //   console.log('🚀 Calling API: createRazorpayOrder', { amount });
  //   const response = await axiosInstance.post(`/api/payment/razorpay-order?amount=${amount}`);
  //   console.log('✅ API Response: createRazorpayOrder', response.data);
  //   return response.data;
  // },
  async createRazorpayOrder(amount: number): Promise<any> {
  console.log("🚀 Calling API: createRazorpayOrder", { amount });

  const response = await axiosInstance.post(
    "/api/payment/razorpay-order",
    null,
    { params: { amount } }
  );

  console.log("✅ API Response: createRazorpayOrder", response.data);
  return response.data;
},


  // --- Data Fetching ---
  async getBanners(): Promise<any[]> {
    console.log('🚀 Calling API: getBanners');
    const response = await axiosInstance.get('/banners');
    return response.data;
  },


  async getCategories(): Promise<any[]> {
    console.log('🚀 Calling API: getCategories');
    const response = await axiosInstance.get('/api/categories');
    return response.data;
  },


  // ==============================
  // PRODUCTS
  // ==============================
  async getAllProducts(): Promise<Product[]> {
  console.log('🚀 Calling API: getAllProducts');
  const response = await axiosInstance.get('/api/products/all?page=0&size=50');
  // Spring Page response has content array
  return response.data.content.map((p: Product) => ({
    ...p,
    isFavorite: Math.random() > 0.8,
    isFeatured: true, // mark frontend featured if needed
  }));
},


async getProductsByCategory(categoryId: string): Promise<Product[]> {
  console.log('🚀 Calling API: getProductsByCategory', { categoryId });
  const response = await axiosInstance.get(`/api/products/category/${categoryId}?page=0&size=50`);
  return response.data.content.map((p: Product) => ({
    ...p,
    isFavorite: Math.random() > 0.8,
  }));
},


async getProductById(id: string): Promise<Product> {
  console.log('🚀 Calling API: getProductById', { id });
  const response = await axiosInstance.get(`/api/products/${id}`);
  return response.data; // single product returned
},


async searchProducts(query: string): Promise<Product[]> {
  const response = await axiosInstance.get(
    `/api/products/search?query=${encodeURIComponent(query)}`
  );

  // Handle different possible response formats
  const products: Product[] =
    response.data?.content ||  // Spring Page style
    response.data?.data ||     // Sometimes wrapped in 'data'
    response.data || [];       // Fallback if it's already an array

  // Ensure we filter out null or missing ids
  return products
    .filter((p: any) => p && p.id != null)
    .map((p: Product) => ({
      ...p,
      isFavorite: Math.random() > 0.8,
    }));
},


async getFeaturedProducts(): Promise<Product[]> {
  console.log('🚀 Calling API: getFeaturedProducts');
  // Fetch all products and mark top 10 as featured (frontend only)
  const all = await this.getAllProducts();
  return all.slice(0, 10).map((p) => ({ ...p, isFeatured: true }));
},


  // ==============================
  // VARIANTS
  // ==============================
  async getVariants(productId: string) {
    console.log('🚀 Calling API: getVariants', { productId });
    const response = await axiosInstance.get(`/api/products/variants/${productId}`);
    return response.data;
  },


  async getVariant(variantId: string) {
    console.log('🚀 Calling API: getVariant', { variantId });
    const response = await axiosInstance.get(`/api/products/variant/${variantId}`);
    return response.data;
  },


  async checkStock(variantId: string, quantity: number) {
    console.log('🚀 Calling API: checkStock', { variantId, quantity });
    const response = await axiosInstance.get(`/api/products/variant/${variantId}/stock?quantity=${quantity}`);
    return response.data;
  },


  async reduceStock(variantId: string, quantity: number) {
    console.log('🚀 Calling API: reduceStock', { variantId, quantity });
    await axiosInstance.post(`/api/products/variant/${variantId}/reduce-stock?quantity=${quantity}`);
  },




  // ============================================
// SHOPPING CART (Real Backend)
// ============================================

// async getCart(userId: number): Promise<CartItem[]> {
//   const res = await axiosInstance.get(`/cart/${userId}`);
//   return res.data; // assuming backend returns List<AddToCartDto>
// },

// async addToCart(userId: number, productId: number, variantId: number, quantity: number = 1): Promise<CartItem[]> {
//   const payload = { userId, productId, variantId, quantity };
//   await axiosInstance.post('/cart', payload);
//   return this.getCart(userId);
// },

// async updateCartItem(itemId: number, quantity: number, userId: number): Promise<CartItem[]> {
//   await axiosInstance.put(`/cart/${itemId}?quantity=${quantity}`);
//   return this.getCart(userId);
// },

// async removeFromCart(itemId: number, userId: number): Promise<CartItem[]> {
//   await axiosInstance.delete(`/cart/${itemId}`);
//   return this.getCart(userId);
// },

// async clearCart(userId: number): Promise<void> {
//   await axiosInstance.delete(`/cart/clear/${userId}`);
// },


  // async getProductById(id: string): Promise<Product> {
  //   const response = await axiosInstance.get(`/api/products/${id}`);
  //   return response.data.data;
  // },

  // async searchProducts(query: string): Promise<Product[]> {
  //   const response = await axiosInstance.get(`/api/products/search?q=${query}`);
  //   return response.data.data;
  // },

   async addToCart(userId: number, productId: number, variantId: number, quantity: number = 1): Promise<void> {

  const payload = {
    userId,
    productId,
    variantId,
    quantity,
  };

  // Backend endpoint (correct)
  await axiosInstance.post('/api/cart', payload);
},

 async toggleWishlist(productId: string): Promise<void> {
  const user = await this.getCurrentUser();
  if (!user) return;

  try {
    const response = await axiosInstance.post(`/api/user/${user.id}/wishlist/toggle`, { productId });
    console.log(response.data.message);
  } catch (error: any) {
    console.error('Wishlist toggle failed:', error.response?.data || error.message);
  }
},
 // Fetch wishlist from backend
async getWishlist(): Promise<Product[]> {
  try {
    const user = await this.getCurrentUser();
    console.log("Current user:", user);
    if (!user) return [];

    const response = await axiosInstance.get(`/api/user/${user.id}/wishlist`);
    const data = response.data;
    console.log("Raw wishlist data:", data);

    // Only include items with valid productId
    const wishlistProducts: Product[] = data
      .filter((w: any) => w.productId != null)  // skip invalid entries
      .map((w: any) => ({
        id: String(w.productId),
        name: w.productName || "Unknown Product",
        imageUrl: w.imageUrl || "https://via.placeholder.com/150",
        defaultVariant: null,
        isFavorite: true,
      }));

    console.log("Transformed wishlist products:", wishlistProducts);

    return wishlistProducts;
  } catch (err) {
    console.error("Failed to fetch wishlist:", err);
    return [];
  }
},

// Check if a product is in wishlist
async isInWishlist(productId: string): Promise<boolean> {
  try {
    const wishlist = await this.getWishlist(); // fetch wishlist
    console.log("Wishlist in isInWishlist():", wishlist);

    const exists = wishlist.some((p: Product) => p.id === productId);
    console.log(`Product ${productId} in wishlist?`, exists);

    return exists;
  } catch (err) {
    console.error("Error in isInWishlist():", err);
    return false;
  }
},




  async updateCartItem(cartItemId: string, quantity: number): Promise<void> {
    await axiosInstance.put(`/api/cart/${cartItemId}?quantity=${quantity}`);
  },

  async removeFromCart(cartItemId: string): Promise<void> {
    await axiosInstance.delete(`/api/cart/${cartItemId}`);
  },

  async clearCart(): Promise<void> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error("User not authenticated");
    await axiosInstance.delete(`/api/cart/${user.id}`);
  },

 async getCart(): Promise<CartItem[]> {
  const user = await this.getCurrentUser();
  console.log("🔍 Current User in getCart(): ", user);

  if (!user) return [];

  const response = await axiosInstance.get(`/api/cart/${user.id}`);
  console.log("🛒 Cart API Response: ", response.data);

  return response.data || [];
},


  // --- Orders ---
 async getOrders(): Promise<Order[]> {
  console.log('🚀 Calling API: getOrders');
  const user = await this.getCurrentUser();
  if (!user) return [];


  const userId = Number(user.id);
  if (isNaN(userId)) {
    console.error("Invalid userId:", user.id);
    return [];
  }


  const response = await axiosInstance.get(`/api/user/${userId}/orders`);
  return response.data || [];
},
  async getOrderById(orderId: string): Promise<Order> {
    console.log('🚀 Calling API: getOrderById', { orderId });
    const response = await axiosInstance.get(`/api/orders/${orderId}`);
    return response.data;
  },


  async createOrder(orderData: any): Promise<void> {
    console.log('🚀 Calling API: createOrder', orderData);
    await axiosInstance.post('/api/orders', orderData);
  },


  // --- Addresses ---
  async getAddresses(): Promise<Address[]> {
    console.log('🚀 Calling API: getAddresses');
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
      const data = response.data.data; // <- Correct: token & user info are inside 'data'
      const token = data.token;
      const userData = { id: data.userId, name: data.name, email: data.email, phone: data.phone };


      if (!token) {
        throw new Error('Token is missing in login response');
      }


      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));


      console.log('Token and user saved successfully!');
    }


    return response.data;
  } catch (error: any) {
    console.error('--- Login API Error ---', error.response?.data || error.message);
    throw error;
  }
};

export const updateProfile = async (userId: string, profileData: Partial<User>) => {
  console.log('🚀 Calling API: updateProfile', { userId, profileData });
  const response = await axiosInstance.put(`/api/auth/profile/${userId}`, profileData);
  console.log('✅ API Response: updateProfile', response.data);
  return response.data;
};


export const changePassword = async (userId: string, oldPassword: string, newPassword: string) => {
  console.log('🚀 Calling API: changePassword', { userId });
  const response = await axiosInstance.put(`/api/auth/password/${userId}`, { oldPassword, newPassword });
  console.log('✅ API Response: changePassword', response.data);
  return response.data;
};


export const saveAddress = async (userId: string, addressData: Address) => {
  // Use POST for new address (no ID), PUT for existing (with ID)
  console.log('🚀 Calling API: saveAddress', { userId, addressData });
  const method = addressData.id ? 'put' : 'post';
  const url = addressData.id ? `/api/user/${userId}/address/${addressData.id}` : `/api/user/${userId}/address`; // Corrected URL
  const response = await axiosInstance[method](url, addressData);
  console.log('✅ API Response: saveAddress', response.data);
  return response.data;
};


export const deleteAddress = async (userId: string, addressId: string) => {
  console.log('🚀 Calling API: deleteAddress', { userId, addressId });
  const response = await axiosInstance.delete(`/api/user/${userId}/address/${addressId}`);
  return response.data;
};


export const addMoneyToWallet = async (verificationPayload: any) => {
  const response = await axiosInstance.post(`/api/payment/wallet/add`, verificationPayload);
  console.log('🚀 Calling API: addMoneyToWallet', verificationPayload);
  console.log('✅ API Response: addMoneyToWallet', response.data);
  return response.data;
};
export const getActiveSpecialOffers = async () => {
  console.log('🚀 Calling API: getActiveSpecialOffers');
  const response = await axiosInstance.get('/api/special-offers/active/light');
  console.log('✅ API Response: getActiveSpecialOffers', response.data);
  return response.data;
};
