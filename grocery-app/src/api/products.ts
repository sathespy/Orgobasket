import axiosInstance from "@/Service/axiosInstance"; // use your configured axios instance

export interface ProductDTO {
  id?: number;
  name: string;
  category?: { id: number; name: string };
  categoryName?: string;
  price: number;          // MUST be a number
  originalPrice?: number;
  rating: number;         // MUST be a number
  image: string;
  stockQuantity: number;  // MUST be a number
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
// CREATE product with FormData
export const createProduct = async (product: ProductDTO & { imageFile?: File }): Promise<ProductDTO | null> => {
  try {
    const formData = new FormData();

    formData.append("name", product.name || "");
    formData.append("price", product.price?.toString() || "0");
    formData.append("originalPrice", product.originalPrice?.toString() || "0");
    formData.append("rating", product.rating?.toString() || "0");
    formData.append("stockQuantity", product.stockQuantity?.toString() || "0");
    formData.append("badge", product.badge || "");
    formData.append("description", product.description || "");

    if (product.category?.id) {
      formData.append("category.id", product.category.id.toString());
    }

    // ✅ Include file if selected
    if (product.imageFile instanceof File) {
      formData.append("file", product.imageFile);
    }

    const res = await axiosInstance.post<ProductDTO>(API, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    return res.data;
  } catch (error: any) {
    console.error("❌ Failed to create product:", error.response?.data || error.message);
    return null;
  }
};


// UPDATE product
export const updateProduct = async (
  id: number,
  product: ProductDTO & { imageFile?: File }
): Promise<ProductDTO | null> => {
  try {
    const formData = new FormData();

    // Basic fields
    formData.append("name", product.name ?? "");
    formData.append("price", product.price?.toString() ?? "0");
    formData.append("originalPrice", product.originalPrice?.toString() ?? "0");
    formData.append("rating", product.rating?.toString() ?? "0");
    formData.append("stockQuantity", product.stockQuantity?.toString() ?? "0");
    formData.append("badge", product.badge ?? "");
    formData.append("description", product.description ?? "");

    // Category
    if (product.category?.id) {
      formData.append("category.id", product.category.id.toString());
    }

    // Optional file upload
    if (product.imageFile instanceof File) {
      formData.append("file", product.imageFile);
    }

    // Send PUT request
    const res = await axiosInstance.put<ProductDTO>(`${API}/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    console.log("✅ Product updated successfully:", res.data);
    return res.data;
  } catch (error: any) {
    console.error(
      `❌ Failed to update product ${id}:`,
      error.response?.data || error.message
    );
    return null;
  }
};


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

export const getProductsByCategory = async (categoryId: number): Promise<ProductDTO[]> => {
  try {
    const res = await axiosInstance.get<ProductDTO[]>(`${API}?categoryId=${categoryId}`);
    return Array.isArray(res.data) ? res.data : [];
  } catch (error: any) {
    console.error(`Failed to fetch products for category ${categoryId}:`, error.response?.data || error.message);
    return [];
  }
};

