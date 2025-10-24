"use client"

import { useState } from "react"
import Header from "@/components/header"
import PromoBanners from "@/components/promo-banners"
import CategoryIcons from "@/components/category-icons"
import ProductSection from "@/components/product-section"
import Footer from "@/components/footer"
import {
  topSellingProducts,
  dailySupplyProducts,
  bestDealsProducts,
  freshDealsProducts,
} from "@/components/products-data"

export default function Home() {
  const [selectedCategory, setSelectedCategory] = useState("all")

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <PromoBanners />
      <div className="container mx-auto px-4 py-8">
        <CategoryIcons selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />

        <ProductSection title="Top Selling Products" products={topSellingProducts} />
        <ProductSection title="Daily Supply Products" products={dailySupplyProducts} />
        <ProductSection title="Best Deals" products={bestDealsProducts} />
        <ProductSection title="Fresh Deals" products={freshDealsProducts} />
      </div>
      <Footer />
    </main>
  )
}
