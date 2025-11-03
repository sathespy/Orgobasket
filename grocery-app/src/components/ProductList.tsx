import React, { useEffect, useState } from "react";
import Header from "./header";
// ✅ missing import fixed
import { useNavigate, useParams } from "react-router-dom";
import Footer from "./footer";
import CategoryIcons from "./category-icons";
import { getProductsByCategory, ProductDTO, VariantDTO } from "@/api/products";

import { motion, AnimatePresence } from "framer-motion";
import { Check, ShoppingCart } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

// import { useNavigate, useParams } from "react-router-dom"; // ✅ only once
// other imports...

// ✅ Product Interface
interface Product {
  id: number;
  name: string;
  category: string;
  variants: VariantDTO[];
  selectedVariant: VariantDTO;
  badge?: string;
  description?: string;
}

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedProductId, setAddedProductId] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  // const navigate = useNavigate(); // ✅ define navigate here
  const { addToCart } = useAuth();
  const { id } = useParams<{ id: string }>();
  const categoryId = Number(id);
  const navigate = useNavigate();
const [categoryName, setCategoryName] = useState<string>("");

  // ✅ Build correct image URLhandleAddToCart
  const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg";
    if (image.startsWith("http") || image.startsWith("data:")) return image;
    const baseUrl =
      import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";
    const fileName = image.replace(/^\/?uploads\//, "").trim();
    return `${baseUrl}/file/download/${fileName}`;
  };

  // ✅ Map backend ProductDTO → frontend Product
  const mapProduct = (p: ProductDTO): Product => {
    const variants = p.variants && p.variants.length > 0
      ? p.variants
      : [
        {
          id: 0,
          variantName: "Default",
          price: 0,
          mrp: 0,
          stockQty: 0,
          rating: 0,
          images: ["/placeholder.jpg"],
          productId: p.id!,
        },
      ];

    return {
      id: p.id!,
      name: p.name,
      category: p.categoryName ?? "Uncategorized",
      variants,
      selectedVariant: variants[0],
      badge: p.badge,
      description: p.description,
    };
  };

  // ✅ Fetch products from API
  const fetchProducts = async (pageNum: number = 0) => {
    setLoading(true);
    try {
      const { products: apiProducts, totalPages } = await getProductsByCategory(
        categoryId,
        pageNum
      );
      const mapped = apiProducts.map(mapProduct);
      setProducts(mapped);
      setTotalPages(totalPages);

      // ✅ Auto-detect category name from first product
      if (mapped.length > 0 && mapped[0].category) {
        setCategoryName(mapped[0].category);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (categoryId) fetchProducts(0);
  }, [categoryId]);

  // ✅ Handle variant change
  const handleVariantChange = (productId: number, variantId: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
            ...p,
            selectedVariant:
              p.variants.find((v) => v.id === variantId) ?? p.selectedVariant,
          }
          : p
      )
    );
  };

  // ✅ Add to cart (connect later)
  const handleAddToCart = (product: Product) => {
    addToCart?.({
      ...product,
      variantId: product.selectedVariant.id,
      quantity: 1,
      price: product.selectedVariant.price,
    });
    setAddedProductId(product.id);
    setTimeout(() => setAddedProductId(null), 1500);
  };

  // ✅ Page change
  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    fetchProducts(newPage);
  };

  return (
    <>
      <Header />
      <CategoryIcons />

      <div className="container mx-auto px-4 py-8">
        {loading ? (
          <p className="text-gray-600 text-center py-8">
            Loading products...
          </p>
        ) : (
          <>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Products</h2>
            {console.log("Product List ", products)}
            {products.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product) => {
                  const isAdded = addedProductId === product.id;
                  const { selectedVariant } = product;

                  return (
                    <motion.div
                      key={product.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => navigate(`/product/${product.id}`)} // ✅ navigate to view page
                      className="border rounded-xl shadow-md hover:shadow-lg transition-all bg-white overflow-hidden flex flex-col justify-between"
                    >
                      <img
                        src={getViewUrl(selectedVariant.images[0])}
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
                              ₹{selectedVariant.price}
                            </span>
                            <span className="text-gray-400 line-through text-sm">
                              ₹{selectedVariant.mrp}
                            </span>
                          </div>

                          {product.badge && (
                            <span className="inline-block mt-2 bg-green-100 text-green-700 text-xs px-2 py-1 rounded">
                              {product.badge}
                            </span>
                          )}

                          {/* ✅ Variant Dropdown */}
                          {product.variants.length > 1 && (
                            <select
                              className="mt-2 border rounded px-2 py-1 w-full text-sm"
                              value={selectedVariant.id}
                               onClick={(e) => e.stopPropagation()} // ✅ stop bubbling to card click
                              onChange={(e) =>
                                handleVariantChange(
                                  product.id,
                                  Number(e.target.value)
                                )
                              }
                            >
                              {product.variants.map((v) => (
                                <option key={v.id} value={v.id}>
                                  {v.variantName} — ₹{v.price}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        {/* ✅ Add to Cart Button */}
                        <div className="mt-auto">
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation(); // ✅ prevents triggering navigate()
                              handleAddToCart(product);
                            }}

                            whileTap={{ scale: 0.9 }}
                            className={`w-full flex items-center justify-center gap-2 py-3 rounded-b-xl text-sm font-medium transition-all ${isAdded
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

            {/* ✅ Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-6 gap-2">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`px-3 py-1 border rounded ${page === i
                        ? "bg-blue-600 text-white"
                        : "bg-white text-gray-700"
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </>
  );
};

export default ProductList;
