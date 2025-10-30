import React, { useEffect, useState } from "react";
import Header from "./header";
import Footer from "./footer";
import CategoryIcons from "./category-icons";
import { useAuth } from "@/context/AuthContext";
import { getProducts, ProductDTO } from "@/api/products";
import { fetchCategories } from "@/api/categories";

interface CategoryType {
  id: number;
  name: string;
  slug: string;
}

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  image: string;
  badge?: string;
  description?: string;
}

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [loading, setLoading] = useState(true);

  const { addToCart, selectedCategory } = useAuth();

  // Convert backend product to frontend-friendly shape
  const mapProduct = (p: ProductDTO): Product => ({
    id: p.id ?? 0,
    name: p.name,
    category: p.categoryName ?? p.category?.name ?? "Uncategorized",
    price: p.price ?? 0,
    originalPrice: p.originalPrice ?? undefined,
    rating: p.rating ?? 0,
    image: getViewUrl(p.image),
    badge: p.badge ?? "",
    description: p.description ?? "",
  });
  //Fetch Img
  const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg";
    if (image.startsWith("http") || image.startsWith("data:")) return image;
    const baseUrl =
      import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";
    const fileName = image.replace(/^\/?uploads\//, "").trim();
    return `${baseUrl}/file/download/${fileName}`;
  };

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories();
        if (Array.isArray(data)) {
          setCategories(
            data.map((c: any) => ({
              id: c.id,
              name: c.name ?? "Unknown",
              slug: c.slug ?? c.name.toLowerCase().replace(/\s+/g, "-"),
            }))
          );
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      }
    };
    loadCategories();
  }, []);

  // Load all products
  useEffect(() => {
    const fetchProductsData = async () => {
      setLoading(true);
      try {
        let allProducts = await getProducts();
        if (!Array.isArray(allProducts)) allProducts = [];
        setProducts(allProducts.map(mapProduct));
      } catch (error) {
        console.error("Failed to load products:", error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchProductsData();
  }, []);

  // Filter products based on selectedCategory, default to "all"
  const currentCategory = selectedCategory?.toLowerCase() || "all";
  const filteredProducts =
    currentCategory === "all"
      ? products
      : products.filter((p) => p.category.toLowerCase() === currentCategory);

  return (
    <>
      <Header />
      <CategoryIcons />

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <p className="text-gray-600 text-center py-8">Loading products...</p>
        ) : (
          <>
            {/* Section Heading */}
            <h2 className="text-3xl font-bold mb-6 text-gray-800">
              {currentCategory === "all" ? "All Products" : currentCategory}
            </h2>

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => (
                  <div
                    key={product.id}
                    className="border rounded-xl shadow-md hover:shadow-lg transition-all bg-white overflow-hidden flex flex-col justify-between"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-4 flex flex-col flex-grow justify-between">
                      <div>
                        <h3 className="font-semibold text-lg mb-1">
                          {product.name}
                        </h3>
                        <p className="text-gray-500 text-sm capitalize">
                          {product.category}
                        </p>

                        <div className="flex justify-between items-center mt-2">
                          <span className="text-primary font-semibold text-lg">
                            ₹{product.price}
                          </span>
                          {product.originalPrice && (
                            <span className="text-gray-400 line-through text-sm">
                              ₹{product.originalPrice}
                            </span>
                          )}
                        </div>

                        {product.badge && (
                          <span className="inline-block mt-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      <div className="mt-auto">
                        <button
                          onClick={() =>
                            addToCart({ ...product, quantity: 1 })
                          }
                          className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white text-sm py-3 rounded-b-xl hover:bg-blue-700 transition"
                        >
                          🛒 Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600">
                No products found for this category.
              </p>
            )}
          </>
        )}
      </div>

      <Footer />
    </>
  );
};

export default ProductList;
