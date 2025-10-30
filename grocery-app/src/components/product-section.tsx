import { useState, useEffect } from "react";
import { ShoppingCart, Heart } from "lucide-react";
import { getProductsByCategory, ProductDTO } from "@/api/products";
import { useAuth } from "@/context/AuthContext";

// Convert backend image path to full URL
const getProductImageUrl = (image?: string) => {
  if (!image) return "/placeholder.svg";
  if (image.startsWith("http") || image.startsWith("data:")) return image;

  const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";
  return `${BASE_URL}/file/download/${image.replace(/^\/?uploads\//, "")}`;
};

interface ProductSectionProps {
  title: string;
  categoryId: number;
}

export default function ProductSection({ title, categoryId }: ProductSectionProps) {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useAuth();

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true);
      try {
        const data = await getProductsByCategory(categoryId);
        const filteredProducts = Array.isArray(data)
          ? data.map((p) => ({
              ...p,
              image: getProductImageUrl(p.image),
            }))
          : [];
        setProducts(filteredProducts);
      } catch (err) {
        console.error(`Failed to fetch products for category ${title}:`, err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, [categoryId, title]);

  const toggleWishlist = (id: number) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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

      {/* ✅ Horizontally scrollable container showing 4 cards at a time */}
      <div className="relative">
        <div
          className="flex gap-6 overflow-x-auto scroll-smooth pb-4 scrollbar-hide"
          style={{
            scrollSnapType: "x mandatory",
            paddingBottom: "8px",
          }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-all duration-300 group flex-shrink-0"
              style={{
                width: "calc(25% - 18px)", // ✅ 4 cards visible at a time
                minWidth: "260px",          // ✅ maintain same card size
                scrollSnapAlign: "start",
              }}
            >
              {/* Image */}
              <div className="relative overflow-hidden bg-muted h-48">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                {product.badge && (
                  <div className="absolute top-2 right-2 bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-bold">
                    {product.badge}
                  </div>
                )}
                <button
                  onClick={() => toggleWishlist(product.id!)}
                  className="absolute top-2 left-2 bg-white/90 hover:bg-white p-2 rounded-full transition"
                >
                  <Heart
                    size={20}
                    className={
                      wishlist.includes(product.id!)
                        ? "fill-red-500 text-red-500"
                        : "text-gray-600"
                    }
                  />
                </button>
              </div>

              {/* Info */}
              <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-semibold text-foreground mb-2 line-clamp-2">
                  {product.name}
                </h3>

                <div className="flex items-center gap-1 mb-3">
                  <div className="flex text-yellow-400">
                    {"★".repeat(Math.floor(product.rating || 0))}
                  </div>
                  <span className="text-xs text-muted-foreground">
                    ({product.rating || 0})
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg font-bold text-primary">
                    ₹{product.price}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-muted-foreground line-through">
                      ₹{product.originalPrice}
                    </span>
                  )}
                </div>

                <button
                  onClick={() => addToCart({ ...product, quantity: 1 })}
                  className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-semibold hover:bg-primary/90 transition flex items-center justify-center gap-2 mt-auto"
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
