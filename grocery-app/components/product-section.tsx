"use client"

import { ShoppingCart, Heart } from "lucide-react"
import { useState } from "react"

interface Product {
  id: number
  name: string
  category: string
  price: number
  originalPrice: number
  rating: number
  image: string
  badge: string
}

interface ProductSectionProps {
  title: string
  products: Product[]
}

export default function ProductSection({ title, products }: ProductSectionProps) {
  const [wishlist, setWishlist] = useState<number[]>([])

  const toggleWishlist = (id: number) => {
    setWishlist((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  return (
    <div className="py-8">
      <div className="flex items-center gap-3 mb-6">
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        <div className="h-1 w-12 bg-primary rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((product) => (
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
    </div>
  )
}
