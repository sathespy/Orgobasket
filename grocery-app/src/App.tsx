import { useState } from "react"
import { Routes, Route } from "react-router-dom"
import Header from "@/components/header"
import PromoBanners from "@/components/promo-banners"
import CategoryIcons from "@/components/category-icons"
import ProductSection from "@/components/product-section"
import CategorySection from "./components/CategorySection"
import Footer from "@/components/footer"
import AdminDashboard from "@/components/admin/AdminDashboard"
import {
  categories,
  topSellingProducts,
  dailySupplyProducts,
  bestDealsProducts,
  freshDealsProducts,
} from "@/components/products-data"

function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState("all")

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 ">
        <CategoryIcons selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} />
        <PromoBanners />
        <CategorySection title="Categories" categories={categories} />
        {/* <ProductSection title="Categories" products={categories} /> */}
        <ProductSection title="Top Selling Products" products={topSellingProducts} />
        <ProductSection title="Daily Supply Products" products={dailySupplyProducts} />
        <ProductSection title="Best Deals" products={bestDealsProducts} />
        <ProductSection title="Fresh Deals" products={freshDealsProducts} />
      </div>
      <Footer />
    </main>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin/*" element={<AdminDashboard />} />
    </Routes>
  )
}

export default App
