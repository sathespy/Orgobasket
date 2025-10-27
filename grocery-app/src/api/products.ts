import axios from "axios";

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

const API = "http://localhost:8080/api/products";

// GET all products
export const getProducts = async (): Promise<ProductDTO[]> => {
  const res = await axios.get<ProductDTO[]>(API);
  return res.data;
};

// GET single product by ID
export const getProduct = async (id: number): Promise<ProductDTO> => {
  const res = await axios.get<ProductDTO>(`${API}/${id}`);
  return res.data;
};

// CREATE product
export const createProduct = async (product: ProductDTO): Promise<ProductDTO> => {
  const res = await axios.post<ProductDTO>(API, product);
  return res.data;
};

// UPDATE product
export const updateProduct = async (id: number, product: ProductDTO): Promise<ProductDTO> => {
  const res = await axios.put<ProductDTO>(`${API}/${id}`, product);
  return res.data;
};

// DELETE product
export const deleteProduct = async (id: number): Promise<void> => {
  await axios.delete(`${API}/${id}`);
};
