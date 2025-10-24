"use client"

import { ShoppingCart, Heart } from "lucide-react"
import { useState } from "react"

const products = [
  {
    id: 1,
    name: "Fresh Red Apples",
    category: "fruits",
    price: 120,
    originalPrice: 150,
    rating: 4.5,
    image: "/red-apples-fresh.jpg",
    badge: "20% OFF",
  },
  {
    id: 2,
    name: "Organic Spinach",
    category: "vegetables",
    price: 45,
    originalPrice: 60,
    rating: 4.8,
    image: "/fresh-spinach-organic.jpg",
    badge: "25% OFF",
  },
  {
    id: 3,
    name: "Full Cream Milk",
    category: "dairy",
    price: 65,
    originalPrice: 75,
    rating: 4.6,
    image: "/milk-bottle-fresh.jpg",
    badge: "13% OFF",
  },
  {
    id: 4,
    name: "Brown Eggs (12)",
    category: "eggs",
    price: 85,
    originalPrice: 100,
    rating: 4.7,
    image: "/brown-eggs-carton.jpg",
    badge: "15% OFF",
  },
  {
    id: 5,
    name: "Whole Wheat Bread",
    category: "bakery",
    price: 55,
    originalPrice: 70,
    rating: 4.4,
    image: "/whole-wheat-bread.png",
    badge: "21% OFF",
  },
  {
    id: 6,
    name: "Orange Juice",
    category: "beverages",
    price: 95,
    originalPrice: 120,
    rating: 4.5,
    image: "/orange-juice-bottle.jpg",
    badge: "21% OFF",
  },
  {
    id: 7,
    name: "Banana Bunch",
    category: "fruits",
    price: 40,
    originalPrice: 50,
    rating: 4.6,
    image: "/fresh-banana-bunch.jpg",
    badge: "20% OFF",
  },
  {
    id: 8,
    name: "Tomatoes (1kg)",
    category: "vegetables",
    price: 35,
    originalPrice: 45,
    rating: 4.3,
    image: "/fresh-red-tomatoes.jpg",
    badge: "22% OFF",
  },
]

interface ProductGridProps {
  category: string
}

export default function ProductGrid({ category }: ProductGridProps) {
  const [wishlist, setWishlist] = useState<number[]>([])

  const filteredProducts = category === "all" ? products : products.filter((p) => p.category === category)

  const toggleWishlist = (id: number) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <div className="py-8">
      <h2 className="text-2xl font-bold mb-6 text-foreground">
        {category === "all" ? "Featured Products" : "Products"}
      </h2>

      {filteredProducts.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg">No products found in this category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-card rounded-lg overflow-hidden border border-border hover:shadow-lg transition-all duration-300 group"
            >
              {/* Image Container */}
              <div className="relative overflow-hidden bg-muted h-48">
                <img
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                />
                {product.badge && (
                  <div className="absolute top-2 right-2 bg-accent text-accent-foreground px-2 py-1 rounded text-xs font-bold">
                    {product.badge}
                  </div>
                )}
                <button
                  onClick={() => toggleWishlist(product.id)}
                  className="absolute top-2 left-2 bg-white/90 hover:bg-white p-2 rounded-full transition"
                >
                  <Heart
                    size={20}
                    className={wishlist.includes(product.id) ? "fill-red-500 text-red-500" : "text-gray-600"}
                  />
                </button>
              </div>

              {/* Product Info */}
              <div className="p-4">
                <h3 className="font-semibold text-foreground mb-2 line-clamp-2">{product.name}</h3>

                {/* Rating */}
                <div className="flex items-center gap-1 mb-3">
                  <div className="flex text-yellow-400">{"★".repeat(Math.floor(product.rating))}</div>
                  <span className="text-xs text-muted-foreground">({product.rating})</span>
                </div>

                {/* Price */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-lg font-bold text-primary">₹{product.price}</span>
                  <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice}</span>
                </div>

                {/* Add to Cart Button */}
                <button className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-semibold hover:bg-primary/90 transition flex items-center justify-center gap-2">
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
