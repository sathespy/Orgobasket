// @ts-nocheck
import { useState, useEffect } from "react";
import { ShoppingCart, Heart, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getProductsByCategory, ProductDTO, VariantDTO } from "@/api/products";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import axiosInstance from "@/Service/axiosInstance"; // ✅ Import axiosInstance globally


/// ✅ Use axiosInstance's base URL dynamically
const getProductImageUrl = (image?: string) => {
  if (!image) return "/placeholder.svg";
  if (image.startsWith("http") || image.startsWith("data:")) return image;

  const baseUrl = axiosInstance.defaults.baseURL;
  return `${baseUrl}/file/download/${image.replace(/^\/?uploads\//, "")}`;
};
interface ProductSectionProps {
  title: string;
  categoryId: number;
}

export default function ProductSection({
  title,
  categoryId,
}: ProductSectionProps) {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [addedProductId, setAddedProductId] = useState<number | null>(null);
  const { addToCart } = useAuth();
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = useState<{ [key: number]: boolean }>(
    {}
  );
  const [selectedVariants, setSelectedVariants] = useState<{
    [key: number]: VariantDTO;
  }>({});

  // Load products
  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const data = await getProductsByCategory(categoryId);
        const productArray = Array.isArray(data.products) ? data.products : [];
        const formattedProducts = productArray.map((p) => ({
          ...p,
          image:
            getProductImageUrl(p.image || p.variants?.[0]?.images?.[0]),
        }));

        setProducts(formattedProducts);
      } catch (err) {
        console.error(`Failed to fetch products for category ${title}:`, err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [categoryId, title]);

  // Variant selection
  const handleSelectVariant = (productId: number, variant: VariantDTO) => {
    setSelectedVariants((prev) => ({ ...prev, [productId]: variant }));
    setOpenDropdown((prev) => ({ ...prev, [productId]: false }));
  };

  const toggleDropdown = (productId: number) => {
    setOpenDropdown((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  const toggleWishlist = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (e: React.MouseEvent, product: ProductDTO) => {
    e.stopPropagation();
    const variant = selectedVariants[product.id!] || product.variants?.[0];
    addToCart({
      id: product.id,
      name: product.name,
      price: variant?.price ?? product.price,
      quantity: 1,
      image: getProductImageUrl(variant?.images?.[0] || product.image),
      variantId: variant?.id,
    });
    setAddedProductId(product.id!);
    setTimeout(() => setAddedProductId(null), 1500);
  };

  if (loading) return <p className="text-center py-8">Loading {title}...</p>;
  if (!products.length) return null;

  return (
    <div className="py-8">
      {/* Category title */}
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <div className="h-1 w-12 bg-primary rounded-full"></div>
      </div>

      {/* Horizontally scrollable cards */}
      <div className="relative">
        <div
          className="flex gap-6 overflow-x-auto scroll-smooth pb-4 scrollbar-hide"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {products.map((product) => {
            const isAdded = addedProductId === product.id;
            const variant = selectedVariants[product.id!] || product.variants?.[0];

            return (
              <motion.div
                key={product.id}
                whileHover={{ scale: 1.02 }}
                onClick={() => navigate(`/product/${product.id}`)}
                className="bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-all duration-300 group flex-shrink-0"
                style={{
                  width: "calc(25% - 18px)",
                  minWidth: "260px",
                  scrollSnapAlign: "start",
                }}
              >
                {/* Image */}
                <div className="relative overflow-hidden bg-muted h-48">
                  {variant?.mrp && variant.mrp > variant.price && (
                    <div className="absolute top-2 left-2 bg-green-700 text-white text-xs font-semibold px-2 py-1 rounded-md shadow-md z-10">
                      {Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)}% OFF
                    </div>
                  )}
                  <img
                    src={getProductImageUrl(variant?.images?.[0] || product.image)}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  {product.badge && (
                    <div className="absolute top-2 right-2 bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-bold">
                      {product.badge}
                    </div>
                  )}
                  {/* <button
                    onClick={(e) => toggleWishlist(e, product.id!)}
                    className="absolute top-2 left-2 bg-white/90 hover:bg-white p-2 rounded-full transition"
                  >
                    {/* <Heart
                      size={20}
                      className={
                        wishlist.includes(product.id!)
                          ? "fill-red-500 text-red-500"
                          : "text-gray-600"
                      }
                    /> */}
                  {/* </button> */}
                </div>

                {/* Info */}
                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="font-semibold text-foreground mb-2 line-clamp-2">
                    {product.name}
                  </h3>
                  {/* ✅ Delivery info */}
                  {/* <p className="text-sm text-green-600 font-medium mb-2">
                    Delivery within 5 mins 🚴‍♂️
                  </p> */}

                  <div className="mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-primary">
                        ₹{variant?.price || product.price}
                      </span>

                      {variant?.mrp && variant.mrp > variant.price && (
                        <span className="text-sm text-gray-500 line-through">
                          ₹{variant.mrp}
                        </span>
                      )}
                    </div>

                    {/* ✅ Show savings text */}
                    {variant?.mrp && variant.mrp > variant.price && (
                      <p className="text-sm text-green-700 mt-1 font-medium">
                        You Save ₹{(variant.mrp - variant.price).toFixed(2)}!
                      </p>
                    )}
                  </div>


                  {/* Variant Dropdown */}
                  {product.variants && product.variants.length > 1 && (
                    <div className="relative mb-4">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDropdown(product.id!);
                        }}
                        className="w-full border border-gray-300 bg-white px-3 py-2 rounded-lg flex justify-between items-center hover:border-blue-500 transition"
                      >
                        <span className="text-sm font-medium text-gray-700">
                          {variant?.variantName || "Select Variant"}
                        </span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-4 w-4 text-gray-600"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d={openDropdown[product.id!] ? "M5 15l7-7 7 7" : "M19 9l-7 7-7-7"}
                          />
                        </svg>
                      </button>

                      <AnimatePresence>
                        {openDropdown[product.id!] && (
                          <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.2 }}
                            className="absolute z-20 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-md overflow-hidden"
                          >
                            {product.variants.map((v) => (
                              <button
                                key={v.id}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectVariant(product.id!, v);
                                }}
                                className={`w-full flex justify-between items-center text-left px-3 py-2 text-sm hover:bg-blue-50 ${variant?.id === v.id
                                  ? "bg-blue-100 font-semibold border-l-4 border-blue-500"
                                  : ""
                                  }`}
                              >
                                <span>{v.variantName}</span>
                                <span>₹{v.price}</span>
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Add to Cart */}
                  <motion.button
                    onClick={(e) => handleAddToCart(e, product)}
                    whileTap={{ scale: 0.95 }}
                    className={`w-full py-2 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all duration-300 ${isAdded ? "bg-green-600 text-white" : "bg-green-600 text-white hover:bg-green-700"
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
                          <Check size={18} />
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
                          <ShoppingCart size={18} />
                          <span>Add to Cart</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div >
  );
}
