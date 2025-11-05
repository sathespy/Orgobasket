import axiosInstance from "@/Service/axiosInstance"

export interface Banner {
  id: number
  title: string
  subtitle: string
  color: string
  image: string
  order: number
  createdAt: string
}

export const colorOptions = [
  { value: "from-green-400 to-green-600", label: "Green" },
  { value: "from-blue-400 to-blue-600", label: "Blue" },
  { value: "from-orange-400 to-orange-600", label: "Orange" },
  { value: "from-purple-400 to-purple-600", label: "Purple" },
  { value: "from-pink-400 to-pink-600", label: "Pink" },
  { value: "from-red-400 to-red-600", label: "Red" },
  { value: "from-yellow-400 to-yellow-600", label: "Yellow" },
  { value: "from-indigo-400 to-indigo-600", label: "Indigo" },
  { value: "from-teal-400 to-teal-600", label: "Teal" },
  { value: "from-cyan-400 to-cyan-600", label: "Cyan" },
]

// ✅ Base backend URL
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend"

// ✅ Helper to fix image path
const getFullImageUrl = (image: string) => {
  if (!image) return "/placeholder.jpg"
  if (image.startsWith("http") || image.startsWith("data:")) return image

  const fileName = image.replace(/^\/?uploads\//, "").trim()
  const fullUrl = `${BASE_URL}/file/download/${fileName}`

  // console.log("🖼️ Converting image path:", image, "➡️", fullUrl)
  return fullUrl
}

// ✅ Fetch all banners
export const fetchBanners = async (): Promise<Banner[]> => {
  try {
    // console.log("📡 Fetching banners from backend...")

    const response = await axiosInstance.get("/banners")

    // console.log("✅ Raw banner data from backend:", response.data)

    const banners: Banner[] = response.data.map((b: any) => ({
      ...b,
      image: getFullImageUrl(b.image),
    }))

    // console.log("🎨 Processed banners with full image URLs:", banners)

    return banners.sort((a, b) => a.order - b.order)
  } catch (error) {
    console.error("❌ Error fetching banners:", error)
    return []
  }
}

// ✅ Fetch banner by ID
export const fetchBannerById = async (id: number): Promise<Banner | null> => {
  try {
    // console.log(`📡 Fetching banner with ID: ${id}`)

    const response = await axiosInstance.get(`/banners/${id}`)

    // console.log("✅ Raw banner data (single):", response.data)

    const banner = response.data
    banner.image = getFullImageUrl(banner.image)

    // console.log("🎨 Processed single banner:", banner)
    return banner
  } catch (error) {
    console.error(`❌ Error fetching banner with id ${id}:`, error)
    return null
  }
}
