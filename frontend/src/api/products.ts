// api/products.ts
import axiosInstance from "@/Service/axiosInstance";

// ------------------ TYPES ------------------
export interface VariantDTO {
  id?: number;
  variantName: string;
  price: number;
  mrp: number;
  stockQty: number;
  rating?: number;
  images?: string[];
  productId?: number;
}

export interface ProductDTO {
  id?: number;
  name: string;
  description?: string;
  section?: string;
  isActive?: boolean;
  categoryId?: number;
  createdAt?: any;
  updatedAt?: any;
  categoryName?: string;
  badge?: string;
  variants?: VariantDTO[];
}

// ------------------ API BASE ------------------
const API = "/api/products";

// ------------------ PRODUCT APIs ------------------

// Get product by ID
export const getProduct = async (id: number): Promise<ProductDTO | null> => {
  try {
    const res = await axiosInstance.get<ProductDTO>(`${API}/${id}`);
    return res.data;
  } catch (error: any) {
    console.error(`Failed to fetch product ${id}:`, error.response?.data || error.message);
    return null;
  }
};

// Create product
export const createProduct = async (product: ProductDTO): Promise<ProductDTO | null> => {
  try {
    const res = await axiosInstance.post<ProductDTO>(API, product);
    return res.data;
  } catch (error: any) {
    console.error("Failed to create product:", error.response?.data || error.message);
    return null;
  }
};

// Update product
export const updateProduct = async (id: number, product: ProductDTO): Promise<ProductDTO | null> => {
  try {
    const res = await axiosInstance.put<ProductDTO>(`${API}/${id}`, product);
    return res.data;
  } catch (error: any) {
    console.error(`Failed to update product ${id}:`, error.response?.data || error.message);
    return null;
  }
};

// Delete product
export const deleteProduct = async (id: number): Promise<boolean> => {
  try {
    await axiosInstance.delete(`${API}/${id}`);
    return true;
  } catch (error: any) {
    console.error(`Failed to delete product ${id}:`, error.response?.data || error.message);
    return false;
  }
};

// Get all products (newest first)
export const getAllProducts = async (
  page: number = 0,
  size: number = 20
): Promise<{ products: ProductDTO[]; totalElements: number; totalPages: number }> => {
  try {
    const res = await axiosInstance.get(`${API}/all?page=${page}&size=${size}`);
    const data = res.data;
    return {
      products: data.content || [],
      totalElements: data.totalElements || 0,
      totalPages: data.totalPages || 0,
    };
  } catch (error: any) {
    console.error("Failed to fetch products:", error.response?.data || error.message);
    return { products: [], totalElements: 0, totalPages: 0 };
  }
};


// Get products by category (paginated)
export const getProductsByCategory = async (
  categoryId: number,
  page: number = 0,
  size: number = 20
): Promise<{ products: ProductDTO[]; totalElements: number; totalPages: number }> => {
  try {
    const res = await axiosInstance.get(`${API}/category/${categoryId}?page=${page}&size=${size}`);
    return {
      products: res.data.content || [],
      totalElements: res.data.totalElements || 0,
      totalPages: res.data.totalPages || 0,
    };
  } catch (error: any) {
    console.error(`Failed to fetch products for category ${categoryId}:`, error.response?.data || error.message);
    return { products: [], totalElements: 0, totalPages: 0 };
  }
};

// ✅ Fetch a single product by ID
export const getProductById = async (id: number): Promise<ProductDTO | null> => {
  try {
    const res = await axiosInstance.get<ProductDTO>(`${API}/${id}`);
    return res.data;
  } catch (error: any) {
    console.error(`Failed to fetch product with ID ${id}:`, error.response?.data || error.message);
    return null;
  }
};
// ------------------ VARIANT APIs ------------------

// Create variant for a product
// export const createVariant = async (productId: number, variant: VariantDTO): Promise<VariantDTO | null> => {
//   try {
//     const res = await axiosInstance.post<VariantDTO>(`${API}/variants/${productId}`, variant);
//     return res.data;
//   } catch (error: any) {
//     console.error(`Failed to create variant for product ${productId}:`, error.response?.data || error.message);
//     return null;
//   }
// };

// // Get all variants of a product
// export const getVariantsByProduct = async (productId: number): Promise<VariantDTO[]> => {
//   try {
//     const res = await axiosInstance.get<VariantDTO[]>(`${API}/variants/${productId}`);
//     return Array.isArray(res.data) ? res.data : [];
//   } catch (error: any) {
//     console.error(`Failed to fetch variants for product ${productId}:`, error.response?.data || error.message);
//     return [];
//   }
// };

// // Get single variant
// export const getVariant = async (variantId: number): Promise<VariantDTO | null> => {
//   try {
//     const res = await axiosInstance.get<VariantDTO>(`${API}/variant/${variantId}`);
//     return res.data;
//   } catch (error: any) {
//     console.error(`Failed to fetch variant ${variantId}:`, error.response?.data || error.message);
//     return null;
//   }
// };

// // Update variant
// export const updateVariant = async (variantId: number, variant: VariantDTO): Promise<VariantDTO | null> => {
//   try {
//     const res = await axiosInstance.put<VariantDTO>(`${API}/variant/${variantId}`, variant);
//     return res.data;
//   } catch (error: any) {
//     console.error(`Failed to update variant ${variantId}:`, error.response?.data || error.message);
//     return null;
//   }
// };

// // Delete variant
// export const deleteVariant = async (variantId: number): Promise<boolean> => {
//   try {
//     await axiosInstance.delete(`${API}/variant/${variantId}`);
//     return true;
//   } catch (error: any) {
//     console.error(`Failed to delete variant ${variantId}:`, error.response?.data || error.message);
//     return false;
//   }
// };
// ✅ Create variant (with image upload)
export const createVariant = async (productId: number, data: FormData): Promise<VariantDTO | null> => {
  try {
    const res = await axiosInstance.post<VariantDTO>(`${API}/variants/${productId}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error: any) {
    console.error(`Failed to create variant for product ${productId}:`, error.response?.data || error.message);
    return null;
  }
};

// ✅ Update variant (with image upload)
export const updateVariant = async (variantId: number, data: FormData): Promise<VariantDTO | null> => {
  try {
    const res = await axiosInstance.put<VariantDTO>(`${API}/variant/${variantId}`, data, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  } catch (error: any) {
    console.error(`Failed to update variant ${variantId}:`, error.response?.data || error.message);
    return null;
  }
};

export const deleteVariant = async (variantId: number): Promise<boolean> => {
  try {
    await axiosInstance.delete(`${API}/variant/${variantId}`);
    return true;
  } catch (error: any) {
    console.error(`Failed to delete variant ${variantId}:`, error.response?.data || error.message);
    return false;
  }
};

export const getVariantsByProduct = async (productId: number): Promise<VariantDTO[]> => {
  try {
    const res = await axiosInstance.get<VariantDTO[]>(`${API}/variants/${productId}`);
    return Array.isArray(res.data) ? res.data : [];
  } catch (error: any) {
    console.error(`Failed to fetch variants for product ${productId}:`, error.response?.data || error.message);
    return [];
  }
};

export const searchProducts = async (query: string) => {
  if (!query.trim()) return [];
  const res = await axiosInstance.get(`/api/products/search`, {
    params: { query },
  });
  return res.data;
};
