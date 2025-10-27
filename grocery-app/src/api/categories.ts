import axios from "axios";

export interface Category {
  id: number;
  name: string;
  image: string;
  description?: string;
  link?: string;
}

// Full backend URL each time
const API_URL = "http://localhost:8181/api/categories";

// Get all categories
export const fetchCategories = async (): Promise<Category[]> => {
  const response = await axios.get<Category[]>(API_URL);
  return response.data;
};

// Create a category
export const createCategory = async (category: Omit<Category, "id">): Promise<Category> => {
  const response = await axios.post<Category>(API_URL, category);
  return response.data;
};

// Update a category
export const updateCategory = async (id: number, category: Partial<Category>): Promise<Category> => {
  const response = await axios.put<Category>(`${API_URL}/${id}`, category);
  return response.data;
};

// Delete a category
export const deleteCategory = async (id: number): Promise<boolean> => {
  await axios.delete(`${API_URL}/${id}`);
  return true;
};
