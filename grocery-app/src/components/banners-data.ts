export interface Banner {
  id: number
  title: string
  subtitle: string
  color: string
  image: string
  isActive: boolean
  order: number
  createdAt: string
}

export const banners: Banner[] = [
  {
    id: 1,
    title: "Fresh Fruits & Vegetables",
    subtitle: "Get 30% OFF on all fresh produce",
    color: "from-green-400 to-green-600",
    image: "/fresh-fruits-vegetables-banner.jpg",
    isActive: true,
    order: 1,
    createdAt: "2024-01-01"
  },
  {
    id: 2,
    title: "Organic Essentials",
    subtitle: "Premium quality at best prices",
    color: "from-orange-400 to-orange-600",
    image: "/organic-products-banner.jpg",
    isActive: true,
    order: 2,
    createdAt: "2024-01-02"
  },
  {
    id: 3,
    title: "Dairy & Milk Products",
    subtitle: "Fresh daily deliveries",
    color: "from-blue-400 to-blue-600",
    image: "/dairy-milk-products-banner.jpg",
    isActive: true,
    order: 3,
    createdAt: "2024-01-03"
  }
]

export const colorOptions = [
  { value: "from-green-400 to-green-600", label: "Green", preview: "bg-gradient-to-r from-green-400 to-green-600" },
  { value: "from-blue-400 to-blue-600", label: "Blue", preview: "bg-gradient-to-r from-blue-400 to-blue-600" },
  { value: "from-orange-400 to-orange-600", label: "Orange", preview: "bg-gradient-to-r from-orange-400 to-orange-600" },
  { value: "from-purple-400 to-purple-600", label: "Purple", preview: "bg-gradient-to-r from-purple-400 to-purple-600" },
  { value: "from-pink-400 to-pink-600", label: "Pink", preview: "bg-gradient-to-r from-pink-400 to-pink-600" },
  { value: "from-red-400 to-red-600", label: "Red", preview: "bg-gradient-to-r from-red-400 to-red-600" },
  { value: "from-yellow-400 to-yellow-600", label: "Yellow", preview: "bg-gradient-to-r from-yellow-400 to-yellow-600" },
  { value: "from-indigo-400 to-indigo-600", label: "Indigo", preview: "bg-gradient-to-r from-indigo-400 to-indigo-600" },
  { value: "from-teal-400 to-teal-600", label: "Teal", preview: "bg-gradient-to-r from-teal-400 to-teal-600" },
  { value: "from-cyan-400 to-cyan-600", label: "Cyan", preview: "bg-gradient-to-r from-cyan-400 to-cyan-600" }
]

export const getActiveBanners = (): Banner[] => {
  return banners
    .filter(banner => banner.isActive)
    .sort((a, b) => a.order - b.order)
}

export const getBannerById = (id: number): Banner | undefined => {
  return banners.find(banner => banner.id === id)
}
