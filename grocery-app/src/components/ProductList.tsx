"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Heart, ShoppingCart, Minus, Plus, Truck, Shield, RotateCcw } from "lucide-react"
import { allProducts } from "./products-data"

interface ProductDetailProps {
  productId: number
}

export default function ProductDetail({ productId }: ProductDetailProps) {
  const router = useRouter()
  const product = allProducts.find((p) => p.id === productId)
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)

  if (!product) {
    return <div className="text-center py-12">Product not found</div>
  }

  // Get related products from the same category
  const relatedProducts = allProducts.filter((p) => p.category === product.category && p.id !== product.id)

  const handleQuantityChange = (value: number) => {
    if (value > 0 && value <= product.stock) {
      setQuantity(value)
    }
  }

  const handleRelatedProductClick = (id: number) => {
    router.push(`/product/${id}`)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Product Section */}
          <div className="lg:col-span-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-card rounded-lg p-6 border border-border">
              {/* Product Image */}
              <div className="flex items-center justify-center bg-muted rounded-lg overflow-hidden">
                <img
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-full object-cover max-h-96"
                />
              </div>

              {/* Product Details */}
              <div className="flex flex-col justify-between">
                {/* Header */}
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h1 className="text-3xl font-bold text-foreground mb-2">{product.name}</h1>
                      <div className="flex items-center gap-2">
                        <div className="flex text-yellow-400">{"★".repeat(Math.floor(product.rating))}</div>
                        <span className="text-sm text-muted-foreground">
                          {product.rating} ({Math.floor(Math.random() * 500) + 100} reviews)
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsWishlisted(!isWishlisted)}
                      className="p-2 hover:bg-muted rounded-full transition"
                    >
                      <Heart
                        size={24}
                        className={isWishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"}
                      />
                    </button>
                  </div>

                  {/* Price Section */}
                  <div className="mb-6 pb-6 border-b border-border">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-4xl font-bold text-primary">₹{product.price}</span>
                      <span className="text-xl text-muted-foreground line-through">₹{product.originalPrice}</span>
                      <span className="bg-accent text-accent-foreground px-3 py-1 rounded text-sm font-bold">
                        {product.badge}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground">You save ₹{product.originalPrice - product.price}</p>
                  </div>

                  {/* Description */}
                  <p className="text-foreground mb-6">{product.description}</p>

                  {/* Stock Info */}
                  <div className="mb-6">
                    <p className="text-sm font-semibold text-foreground mb-2">
                      Stock Available: <span className="text-primary">{product.stock} units</span>
                    </p>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-primary h-2 rounded-full"
                        style={{ width: `${Math.min((product.stock / 100) * 100, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quantity and Add to Cart */}
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-foreground">Quantity:</span>
                    <div className="flex items-center border border-border rounded-lg">
                      <button
                        onClick={() => handleQuantityChange(quantity - 1)}
                        className="p-2 hover:bg-muted transition"
                      >
                        <Minus size={18} />
                      </button>
                      <span className="px-4 py-2 font-semibold">{quantity}</span>
                      <button
                        onClick={() => handleQuantityChange(quantity + 1)}
                        className="p-2 hover:bg-muted transition"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                  </div>

                  <button className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-bold text-lg hover:bg-primary/90 transition flex items-center justify-center gap-2">
                    <ShoppingCart size={20} />
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>

            {/* Benefits Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="bg-card border border-border rounded-lg p-4 flex items-start gap-3">
                <Truck className="text-primary flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Free Delivery</h3>
                  <p className="text-sm text-muted-foreground">On orders above ₹500</p>
                </div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 flex items-start gap-3">
                <Shield className="text-primary flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="font-semibold text-foreground mb-1">100% Authentic</h3>
                  <p className="text-sm text-muted-foreground">Directly from suppliers</p>
                </div>
              </div>
              <div className="bg-card border border-border rounded-lg p-4 flex items-start gap-3">
                <RotateCcw className="text-primary flex-shrink-0 mt-1" size={24} />
                <div>
                  <h3 className="font-semibold text-foreground mb-1">Easy Returns</h3>
                  <p className="text-sm text-muted-foreground">7 days return policy</p>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold text-foreground mb-4">Related Products</h2>
              <div className="space-y-4">
                {relatedProducts.length > 0 ? (
                  relatedProducts.map((relatedProduct) => (
                    <div
                      key={relatedProduct.id}
                      onClick={() => handleRelatedProductClick(relatedProduct.id)}
                      className="border border-border rounded-lg overflow-hidden hover:shadow-md transition cursor-pointer group"
                    >
                      <div className="bg-muted h-24 overflow-hidden">
                        <img
                          src={relatedProduct.image || "/placeholder.svg"}
                          alt={relatedProduct.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                        />
                      </div>
                      <div className="p-3">
                        <h3 className="font-semibold text-sm text-foreground line-clamp-2 mb-2">
                          {relatedProduct.name}
                        </h3>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-lg font-bold text-primary">₹{relatedProduct.price}</span>
                          <span className="text-xs text-muted-foreground line-through">
                            ₹{relatedProduct.originalPrice}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mb-3">
                          <div className="flex text-yellow-400 text-xs">
                            {"★".repeat(Math.floor(relatedProduct.rating))}
                          </div>
                          <span className="text-xs text-muted-foreground">{relatedProduct.rating}</span>
                        </div>
                        <button className="w-full bg-primary text-primary-foreground py-2 rounded text-sm font-semibold hover:bg-primary/90 transition">
                          View
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No related products found</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}