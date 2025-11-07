// api/user.ts
import axiosInstance from "@/Service/axiosInstance";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  wallet?: number;
  blocked?: boolean;
}

export interface Address {
  id: number;
  street: string;
  city: string;
  state: string;
  zipcode: string;
  country: string;
}

export interface Wishlist {
  id: number;
  productId: number;
  quantity: number;
}

export interface Invoice {
  id: number;
  amount: number;
  status: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: string;
  total: number;
}

export interface UserUpdateRequest {
  name?: string;
  email?: string;
  phone?: string;
}

const API_URL = "/api/user";

// Fetch all users
export const fetchAllUsers = async (): Promise<User[]> => {
  const response = await axiosInstance.get(API_URL + "/all");
  return Array.isArray(response.data) ? response.data : [];
};

// Fetch user by ID
export const fetchUserById = async (id: number): Promise<User | null> => {
  const response = await axiosInstance.get(`${API_URL}/${id}`);
  return response.data ?? null;
};

// Fetch combined user data
export const fetchAllUserData = async (userId: number): Promise<any> => {
  const response = await axiosInstance.get(`${API_URL}/${userId}/getAll`);
  return response.data;
};

// Fetch user orders
export const fetchUserOrders = async (userId: number): Promise<Order[]> => {
  const response = await axiosInstance.get(`${API_URL}/${userId}/orders`);
  return Array.isArray(response.data) ? response.data : [];
};

// Fetch user wishlist
export const fetchUserWishlist = async (userId: number): Promise<Wishlist[]> => {
  const response = await axiosInstance.get(`${API_URL}/${userId}/wishlist`);
  return Array.isArray(response.data) ? response.data : [];
};

// Fetch user addresses
export const fetchUserAddresses = async (userId: number): Promise<Address[]> => {
  const response = await axiosInstance.get(`${API_URL}/${userId}/addresses`);
  return Array.isArray(response.data) ? response.data : [];
};

// Fetch user invoices
export const fetchUserInvoices = async (userId: number): Promise<Invoice[]> => {
  const response = await axiosInstance.get(`${API_URL}/${userId}/invoices`);
  return Array.isArray(response.data) ? response.data : [];
};

// Update wallet balance
export const updateUserWallet = async (userId: number, amount: number): Promise<User> => {
  const response = await axiosInstance.put(`${API_URL}/${userId}/wallet`, null, {
    params: { amount },
  });
  return response.data;
};

// Update user address
export const updateUserAddress = async (userId: number, address: Address): Promise<Address> => {
  const response = await axiosInstance.put(`${API_URL}/${userId}/address`, address);
  return response.data;
};

// Delete user address
export const deleteUserAddress = async (userId: number, addressId: number): Promise<boolean> => {
  await axiosInstance.delete(`${API_URL}/${userId}/address/${addressId}`);
  return true;
};

// Update user details
export const updateUserDetails = async (id: number, data: UserUpdateRequest): Promise<User> => {
  const response = await axiosInstance.put(`${API_URL}/update/${id}`, data);
  return response.data;
};

// Delete user
export const deleteUser = async (id: number): Promise<boolean> => {
  await axiosInstance.delete(`${API_URL}/${id}`);
  return true;
};

// Block user
export const blockUser = async (id: number): Promise<string> => {
  const response = await axiosInstance.put(`${API_URL}/block/${id}`);
  return response.data;
};

// Unblock user
export const unblockUser = async (id: number): Promise<string> => {
  const response = await axiosInstance.put(`${API_URL}/unblock/${id}`);
  return response.data;
};
