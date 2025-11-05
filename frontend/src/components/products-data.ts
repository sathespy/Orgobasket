// src/data/product-data.ts

export interface Category {
  id: number
  name: string
  image: string
  link: string
   slug: string // ✅ Add this
  
}

export interface Product {
  id: number
  name: string
  category: string
  price: number
  originalPrice: number
  rating: number
  image: string
   badge?: string
  description?: string // ✅ Add this
  stock?: number        // optional if not all have it
  isActive?: boolean    // ✅ Add this
}

export const categories: Category[] = [
  { id: 1, name: "Fruits", image: "/category-fruits.jpg", link: "/category/fruits", slug: "fruits" },
  { id: 2, name: "Vegetables", image: "/category-vegetables.jpg", link: "/category/vegetables", slug: "vegetables" },
  { id: 3, name: "Dairy", image: "/category-dairy.jpg", link: "/category/dairy", slug: "dairy" },
  { id: 4, name: "Eggs", image: "/category-eggs.jpg", link: "/category/eggs", slug: "eggs" },
  { id: 5, name: "Bakery", image: "/category-bakery.jpg", link: "/category/bakery", slug: "bakery" },
  { id: 6, name: "Beverages", image: "/category-beverages.jpg", link: "/category/beverages", slug: "beverages" },
  { id: 7, name: "Groceries", image: "/category-groceries.jpg", link: "/category/groceries", slug: "groceries" },
]

export const topSellingProducts: Product[] = [
  { id: 1, name: "Fresh Red Apples", category: "fruits", price: 120, originalPrice: 150, rating: 4.5, image: "/red-apples-fresh.jpg", badge: "20% OFF" },
  { id: 2, name: "Organic Spinach", category: "vegetables", price: 45, originalPrice: 60, rating: 4.8, image: "/fresh-spinach-organic.jpg", badge: "25% OFF" },
  { id: 3, name: "Full Cream Milk", category: "dairy", price: 65, originalPrice: 75, rating: 4.6, image: "/milk-bottle-fresh.jpg", badge: "13% OFF" },
  { id: 4, name: "Brown Eggs (12)", category: "eggs", price: 85, originalPrice: 100, rating: 4.7, image: "/brown-eggs-carton.jpg", badge: "15% OFF" },
]

export const dailySupplyProducts: Product[] = [
  { id: 5, name: "Whole Wheat Bread", category: "bakery", price: 55, originalPrice: 70, rating: 4.4, image: "/whole-wheat-bread.png", badge: "21% OFF" },
  { id: 6, name: "Orange Juice", category: "beverages", price: 95, originalPrice: 120, rating: 4.5, image: "/orange-juice-bottle.jpg", badge: "21% OFF" },
  { id: 7, name: "Banana Bunch", category: "fruits", price: 40, originalPrice: 50, rating: 4.6, image: "/fresh-banana-bunch.jpg", badge: "20% OFF" },
  { id: 8, name: "Tomatoes (1kg)", category: "vegetables", price: 35, originalPrice: 45, rating: 4.3, image: "/fresh-red-tomatoes.jpg", badge: "22% OFF" },
]

export const bestDealsProducts: Product[] = [
  { id: 9, name: "Cheddar Cheese", category: "dairy", price: 180, originalPrice: 250, rating: 4.7, image: "/cheddar-cheese-block.jpg", badge: "28% OFF" },
  { id: 10, name: "Almond Butter", category: "groceries", price: 320, originalPrice: 450, rating: 4.6, image: "/almond-butter-jar.jpg", badge: "29% OFF" },
  { id: 11, name: "Greek Yogurt", category: "dairy", price: 75, originalPrice: 100, rating: 4.8, image: "/greek-yogurt-cup.jpg", badge: "25% OFF" },
  { id: 12, name: "Honey Jar", category: "groceries", price: 280, originalPrice: 350, rating: 4.9, image: "/honey-jar-organic.jpg", badge: "20% OFF" },
]

export const freshDealsProducts: Product[] = [
  { id: 13, name: "Carrot (1kg)", category: "vegetables", price: 30, originalPrice: 45, rating: 4.5, image: "/fresh-carrots-bundle.jpg", badge: "33% OFF" },
  { id: 14, name: "Broccoli", category: "vegetables", price: 50, originalPrice: 70, rating: 4.6, image: "/fresh-broccoli.jpg", badge: "29% OFF" },
  { id: 15, name: "Mango (6 pcs)", category: "fruits", price: 150, originalPrice: 200, rating: 4.7, image: "/fresh-mangoes-bunch.jpg", badge: "25% OFF" },
  { id: 16, name: "Strawberries", category: "fruits", price: 120, originalPrice: 160, rating: 4.8, image: "/fresh-strawberries.jpg", badge: "25% OFF" },
]
