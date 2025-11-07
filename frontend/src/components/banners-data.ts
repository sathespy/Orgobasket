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

const getFullImageUrl = (image: string) => {
  if (!image) return "/placeholder.jpg"
  if (image.startsWith("http") || image.startsWith("data:")) return image

  const fileName = image.replace(/^\/?uploads\//, "").trim()
  const baseUrl = axiosInstance.defaults.baseURL
  return `${baseUrl}/file/download/${fileName}`
}



export const fetchBanners = async (): Promise<Banner[]> => {
  try {


    const response = await axiosInstance.get("/banners")


    const banners: Banner[] = response.data.map((b: any) => ({
      ...b,
      image: getFullImageUrl(b.image),
    }))



    return banners.sort((a, b) => a.order - b.order)
  } catch (error) {
    console.error("❌ Error fetching banners:", error)
    return []
  }
}


export const fetchBannerById = async (id: number): Promise<Banner | null> => {
  try {


    const response = await axiosInstance.get(`/banners/${id}`)



    const banner = response.data
    banner.image = getFullImageUrl(banner.image)


    return banner
  } catch (error) {
    console.error(`❌ Error fetching banner with id ${id}:`, error)
    return null
  }
}
