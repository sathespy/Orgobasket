import React, { useEffect, useState } from "react";
import Header from "./header";
import { useNavigate } from "react-router-dom"; // ✅ missing import fixed
import Footer from "./footer";
import CategoryIcons from "./category-icons";
import { useAuth } from "@/context/AuthContext";
import { getProducts, ProductDTO } from "@/api/products";
import { fetchCategories } from "@/api/categories";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ShoppingCart } from "lucide-react";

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
  const [addedProductId, setAddedProductId] = useState<number | null>(null);

  const { addToCart, selectedCategory } = useAuth();
   const navigate = useNavigate();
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

  const currentCategory = selectedCategory?.toLowerCase() || "all";
  const filteredProducts =
    currentCategory === "all"
      ? products
      : products.filter((p) => p.category.toLowerCase() === currentCategory);

  const handleAddToCart = (product: Product) => {
     e.stopPropagation(); // ✅ Prevent navigation when clicking "Add to Cart"
    addToCart({ ...product, quantity: 1 });
    setAddedProductId(product.id);

    setTimeout(() => setAddedProductId(null), 1500); // Reset animation after 1.5s
  };

  return (
    <>
      <Header />
      <CategoryIcons />

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <p className="text-gray-600 text-center py-8">Loading products...</p>
        ) : (
          <>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">
              {currentCategory === "all" ? "All Products" : currentCategory}
            </h2>

            {filteredProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => {
                  const isAdded = addedProductId === product.id;
                  return (
                    <motion.div
                      key={product.id}
                      whileHover={{ scale: 1.02 }}
                       onClick={() => navigate(`/product/${product.id}`)} // ✅ navigate to view page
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
                          <motion.button
                            onClick={() => handleAddToCart(product)}
                            whileTap={{ scale: 0.9 }}
                            className={`w-full flex items-center justify-center gap-2 py-3 rounded-b-xl text-sm font-medium transition-all ${
                              isAdded
                                ? "bg-green-600 text-white"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                          >
                            <AnimatePresence mode="wait" initial={false}>
                              {isAdded ? (
                                <motion.div
                                  key="added"
                                  initial={{ scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="flex items-center gap-2"
                                >
                                  <Check className="w-5 h-5" />
                                  <span>Added!</span>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="add"
                                  initial={{ scale: 0.8, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0.8, opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className="flex items-center gap-2"
                                >
                                  <ShoppingCart className="w-5 h-5" />
                                  <span>Add to Cart</span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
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
