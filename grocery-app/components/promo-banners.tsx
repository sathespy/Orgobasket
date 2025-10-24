"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

const banners = [
  {
    id: 1,
    title: "Fresh Fruits & Vegetables",
    subtitle: "Get 30% OFF on all fresh produce",
    color: "from-green-400 to-green-600",
    image: "/fresh-fruits-vegetables-banner.jpg",
  },
  {
    id: 2,
    title: "Organic Essentials",
    subtitle: "Premium quality at best prices",
    color: "from-orange-400 to-orange-600",
    image: "/organic-products-banner.jpg",
  },
  {
    id: 3,
    title: "Dairy & Milk Products",
    subtitle: "Fresh daily deliveries",
    color: "from-blue-400 to-blue-600",
    image: "/dairy-milk-products-banner.jpg",
  },
]

export default function PromoBanners() {
  const [currentBanner, setCurrentBanner] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % banners.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const nextBanner = () => setCurrentBanner((prev) => (prev + 1) % banners.length)
  const prevBanner = () => setCurrentBanner((prev) => (prev - 1 + banners.length) % banners.length)

  return (
    <div className="relative w-full overflow-hidden bg-muted">
      <div className="container mx-auto px-4 py-6">
        <div className="relative rounded-lg overflow-hidden shadow-lg">
          {/* Banner Carousel */}
          <div className="relative h-64 md:h-80">
            {banners.map((banner, index) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-500 ${
                  index === currentBanner ? "opacity-100" : "opacity-0"
                }`}
              >
                <div className={`w-full h-full bg-gradient-to-r ${banner.color} flex items-center justify-center`}>
                  <div className="text-center text-white z-10">
                    <h2 className="text-3xl md:text-4xl font-bold mb-2">{banner.title}</h2>
                    <p className="text-lg md:text-xl mb-4">{banner.subtitle}</p>
                    <button className="bg-white text-primary px-6 py-2 rounded-full font-semibold hover:shadow-lg transition">
                      Shop Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Buttons */}
          <button
            onClick={prevBanner}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white p-2 rounded-full transition"
          >
            <ChevronLeft size={24} className="text-primary" />
          </button>
          <button
            onClick={nextBanner}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/80 hover:bg-white p-2 rounded-full transition"
          >
            <ChevronRight size={24} className="text-primary" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {banners.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentBanner(index)}
                className={`w-2 h-2 rounded-full transition ${
                  index === currentBanner ? "bg-white w-6" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
