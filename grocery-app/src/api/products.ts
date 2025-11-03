import axiosInstance from "@/Service/axiosInstance"; // use your configured axios instance

// types.ts (or at top of component file)
export interface VariantDTO {
  id: number;
  variantName: string;
  price: number;
  mrp: number;
  stockQty: number;
  rating: number;
  images: string[];
  productId: number;
}

export interface ProductDTO {
  id: number;
  name: string;
  description?: string;
  section?: string;
  isActive?: boolean;
  categoryId?: number;
  categoryName?: string;
  badge?: string;
  defaultVariant?: VariantDTO | null;
  variants?: VariantDTO[];
}

// frontend/UI model (rename to avoid collision)
export interface UIProduct {
  id: number;
  name: string;
  category: string;
  variants: VariantDTO[];         // all variants
  selectedVariant: VariantDTO;    // currently selected variant
  badge?: string;
  description?: string;
}

const API = "/api/products";

// GET all products
export const getProducts = async (): Promise<ProductDTO[]> => {
  try {
    const res = await axiosInstance.get<ProductDTO[]>(API);
    return Array.isArray(res.data) ? res.data : [];
  } catch (error: any) {
    console.error("Failed to fetch products:", error.response?.data || error.message);
    return [];
  }
};

// GET single product by ID
export const getProduct = async (id: number): Promise<ProductDTO | null> => {
  try {
    const res = await axiosInstance.get<ProductDTO>(`${API}/${id}`);
    return res.data;
  } catch (error: any) {
    console.error(`Failed to fetch product ${id}:`, error.response?.data || error.message);
    return null;
  }
};

// CREATE product
// export const createProduct = async (product: ProductDTO & { imageFile?: File }): Promise<ProductDTO | null> => {
//   try {
//     const formData = new FormData();

//     formData.append("name", product.name || "");
//     formData.append("price", product.price?.toString() || "0");
//     formData.append("originalPrice", product.originalPrice?.toString() || "0");
//     formData.append("rating", product.rating?.toString() || "0");
//     formData.append("stockQuantity", product.stockQuantity?.toString() || "0");
//     formData.append("badge", product.badge || "");
//     formData.append("description", product.description || "");

//     if (product.category?.id) {
//       formData.append("category.id", product.category.id.toString());
//     }

//     // ✅ Include file if selected
//     if (product.imageFile instanceof File) {
//       formData.append("file", product.imageFile);
//     }

//     const res = await axiosInstance.post<ProductDTO>(API, formData, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });

//     return res.data;
//   } catch (error: any) {
//     console.error("❌ Failed to create product:", error.response?.data || error.message);
//     return null;
//   }
// };


// UPDATE product
// export const updateProduct = async (
//   id: number,
//   product: ProductDTO & { imageFile?: File }
// ): Promise<ProductDTO | null> => {
//   try {
//     const formData = new FormData();

//     // Basic fields
//     formData.append("name", product.name ?? "");
//     formData.append("price", product.price?.toString() ?? "0");
//     formData.append("originalPrice", product.originalPrice?.toString() ?? "0");
//     formData.append("rating", product.rating?.toString() ?? "0");
//     formData.append("stockQuantity", product.stockQuantity?.toString() ?? "0");
//     formData.append("badge", product.badge ?? "");
//     formData.append("description", product.description ?? "");

//     // Category
//     if (product.category?.id) {
//       formData.append("category.id", product.category.id.toString());
//     }

//     // Optional file upload
//     if (product.imageFile instanceof File) {
//       formData.append("file", product.imageFile);
//     }

//     // Send PUT request
//     const res = await axiosInstance.put<ProductDTO>(`${API}/${id}`, formData, {
//       headers: { "Content-Type": "multipart/form-data" },
//     });

//     console.log("✅ Product updated successfully:", res.data);
//     return res.data;
//   } catch (error: any) {
//     console.error(
//       `❌ Failed to update product ${id}:`,
//       error.response?.data || error.message
//     );
//     return null;
//   }
// };


// DELETE product
export const deleteProduct = async (id: number): Promise<boolean> => {
  try {
    const res = await axiosInstance.delete(`${API}/${id}`);
    console.log(`🗑️ Product ${id} deleted successfully`, res.status);
    return true;
  } catch (error: any) {
    console.error(
      `❌ Failed to delete product ${id}:`,
      error.response?.data || error.message
    );
    return false;
  }

};

export const getProductsByCategory = async (
  categoryId: number,
  page: number = 0,
  size: number = 20
): Promise<{ products: ProductDTO[]; totalElements: number; totalPages: number }> => {
  try {
    const res = await axiosInstance.get<{
      content: ProductDTO[];
      totalElements: number;
      totalPages: number;
    }>(`${API}/category/${categoryId}?page=${page}&size=${size}`);

    return {
      products: Array.isArray(res.data.content) ? res.data.content : [],
      totalElements: res.data.totalElements,
      totalPages: res.data.totalPages,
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