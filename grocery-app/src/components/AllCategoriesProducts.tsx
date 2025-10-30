import { useState, useEffect } from "react";
import ProductSection from "./product-section"; 
import { fetchCategories, Category } from "@/api/categories";

export default function AllCategoriesProducts() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      try {
        const data = await fetchCategories();
        setCategories(data);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    loadCategories();
  }, []);

  if (loading) return <p className="text-center py-8">Loading categories...</p>;
  if (!categories.length) return <p className="text-center py-8">No categories found.</p>;

  return (
    <div>
      {categories.map((category) => (
        <ProductSection
          key={category.id}
          title={category.name}
          categoryId={category.id}
        />
      ))}
    </div>
  );
}
