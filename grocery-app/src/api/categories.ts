// api/categories.ts
import axiosInstance from "@/Service/axiosInstance"; // make sure this exports your configured axios instance

export interface Category {
  id: number;
  name: string;
  image: string;
  description?: string;
  link?: string;
}

const API_URL = "/api/categories"; // axiosInstance already has baseURL

// Create a category
export const createCategory = async (data: FormData): Promise<Category> => {
  const response = await axiosInstance.post(API_URL, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// Fetch all categories
export const fetchCategories = async (): Promise<Category[]> => {
  const response = await axiosInstance.get(API_URL);
  // Ensure we always return an array
  if (Array.isArray(response.data)) return response.data;
  if (response.data?.categories && Array.isArray(response.data.categories)) return response.data.categories;
  return [];
};

// Update a category
export const updateCategory = async (id: number, data: FormData): Promise<Category> => {
  const response = await axiosInstance.put(`${API_URL}/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

// Delete a category
export const deleteCategory = async (id: number): Promise<boolean> => {
  await axiosInstance.delete(`${API_URL}/${id}`);
  return true;
};
