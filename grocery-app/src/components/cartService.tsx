import axiosInstance from "@/Service/axiosInstance"

// ✅ Matches your backend DTO
export interface AddToCartDto {
  id?: number;
  userId: number;
  productId: number;
  variantId: number;
  productName: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

// ✅ API service functions
export const addToCart = (data: AddToCartDto) =>
  axiosInstance.post<AddToCartDto>("/api/cart", data);

export const getCartItems = (userId: number) =>
  axiosInstance.get<AddToCartDto[]>(`/api/cart/${userId}`);

export const updateCartItem = (id: number, quantity: number) =>
  axiosInstance.put<AddToCartDto>(`/api/cart/${id}`, null, { params: { quantity } });

export const removeCartItem = (id: number) =>
  axiosInstance.delete<void>(`/api/cart/${id}`);

export const clearCart = (userId: number) =>
  axiosInstance.delete<void>(`/api/cart/clear/${userId}`);
