import axiosInstance from "@/Service/axiosInstance"; // use your configured axios instance

export interface ProductDTO {
  id?: number;
  name: string;
  category?: { id: number; name: string };
  categoryName?: string;
  price: number;
  originalPrice?: number;
  rating: number;
  image: string;
  stockQuantity: number;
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
export const createProduct = async (product: ProductDTO): Promise<ProductDTO | null> => {
  try {
    const res = await axiosInstance.post<ProductDTO>(API, product);
    return res.data;
  } catch (error: any) {
    console.error("Failed to create product:", error.response?.data || error.message);
    return null;
  }
};

// UPDATE product
export const updateProduct = async (id: number, product: ProductDTO): Promise<ProductDTO | null> => {
  try {
    const res = await axiosInstance.put<ProductDTO>(`${API}/${id}`, product);
    return res.data;
  } catch (error: any) {
    console.error(`Failed to update product ${id}:`, error.response?.data || error.message);
    return null;
  }
};

// DELETE product
export const deleteProduct = async (id: number): Promise<boolean> => {
  try {
    await axiosInstance.delete(`${API}/${id}`);
    return true;
  } catch (error: any) {
    console.error(`Failed to delete product ${id}:`, error.response?.data || error.message);
    return false;
  }
};
