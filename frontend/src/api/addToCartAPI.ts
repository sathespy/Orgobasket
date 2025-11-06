import axiosInstance from "@/Service/axiosInstance";

// ------------------ TYPES ------------------
export interface AddToCartDTO {
  id?: number;
  userId: number;
  productId: number;
  variantId: number;
  quantity: number;
  unitPrice?: number;
  totalPrice?: number;
}

// ------------------ API BASE ------------------
const API = "/api/cart";

// ------------------ CART APIs ------------------

// ✅ Add product to cart
export const addToCart = async (cartData: AddToCartDTO) => {
  const response = await axiosInstance.post(`${API}`, cartData);
  return response.data;
};

// ✅ Update quantity of a cart item
export const updateCartItem = async (id: number, quantity: number) => {
  const response = await axiosInstance.put(`${API}/${id}?quantity=${quantity}`);
  return response.data;
};

// ✅ Remove a specific item from the cart
export const removeCartItem = async (id: number) => {
  const response = await axiosInstance.delete(`${API}/${id}`);
  return response.data;
};

// ✅ Get all cart items for a specific user
export const getUserCart = async (userId: number) => {
  const response = await axiosInstance.get(`${API}/${userId}`);
  return response.data;
};

// ✅ Clear all items from the user's cart
export const clearCart = async (userId: number) => {
  const response = await axiosInstance.delete(`${API}/clear/${userId}`);
  return response.data;
};
