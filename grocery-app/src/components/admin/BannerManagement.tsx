import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Search, Image, Eye, ArrowUpDown, Upload, X } from "lucide-react"
import { banners, colorOptions, Banner } from "../banners-data"

const BannerManagement = () => {
  const [bannersList, setBannersList] = useState<Banner[]>(banners)

  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null)
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    color: "from-green-400 to-green-600",
    image: "",
    isActive: true,
    order: 1
  })

  const colorOptions = [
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

  const filteredBanners = bannersList.filter(banner =>
    banner.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    banner.subtitle.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setIsUploading(true)
      
      // Create a preview URL for the uploaded file
      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setUploadedImage(result)
        setFormData(prev => ({ ...prev, image: result }))
        setIsUploading(false)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleRemoveImage = () => {
    setUploadedImage(null)
    setFormData(prev => ({ ...prev, image: "" }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (editingBanner) {
      // Update existing banner
      setBannersList(prev => prev.map(banner => 
        banner.id === editingBanner.id 
          ? { ...banner, ...formData, id: editingBanner.id }
          : banner
      ))
    } else {
      // Add new banner
      const newBanner: Banner = {
        ...formData,
        id: Math.max(...banners.map(b => b.id)) + 1,
        createdAt: new Date().toISOString().split('T')[0]
      }
      setBannersList(prev => [...prev, newBanner])
    }
    
    resetForm()
  }

  const handleEdit = (banner: Banner) => {
    setEditingBanner(banner)
    setFormData({
      title: banner.title,
      subtitle: banner.subtitle,
      color: banner.color,
      image: banner.image,
      isActive: banner.isActive,
      order: banner.order
    })
    setUploadedImage(banner.image.startsWith('data:') ? banner.image : null)
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setBannersList(prev => prev.filter(banner => banner.id !== id))
  }

  const handleReorder = (id: number, direction: 'up' | 'down') => {
    setBannersList(prev => {
      const sortedBanners = [...prev].sort((a, b) => a.order - b.order)
      const currentIndex = sortedBanners.findIndex(b => b.id === id)
      
      if (direction === 'up' && currentIndex > 0) {
        [sortedBanners[currentIndex], sortedBanners[currentIndex - 1]] = 
        [sortedBanners[currentIndex - 1], sortedBanners[currentIndex]]
      } else if (direction === 'down' && currentIndex < sortedBanners.length - 1) {
        [sortedBanners[currentIndex], sortedBanners[currentIndex + 1]] = 
        [sortedBanners[currentIndex + 1], sortedBanners[currentIndex]]
      }
      
      return sortedBanners.map((banner, index) => ({ ...banner, order: index + 1 }))
    })
  }

  const resetForm = () => {
    setFormData({
      title: "",
      subtitle: "",
      color: "from-green-400 to-green-600",
      image: "",
      isActive: true,
      order: bannersList.length + 1
    })
    setEditingBanner(null)
    setUploadedImage(null)
    setIsDialogOpen(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const activeBanners = bannersList.filter(b => b.isActive).length
  const totalBanners = bannersList.length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banner Management</h1>
          <p className="text-sm text-gray-600">Manage promotional banners displayed on the homepage</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingBanner ? "Edit Banner" : "Add New Banner"}
              </DialogTitle>
              <DialogDescription>
                {editingBanner 
                  ? "Update the banner information below." 
                  : "Fill in the details to create a new promotional banner."
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Banner Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Enter banner title"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subtitle">Banner Subtitle</Label>
                <Textarea
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData(prev => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="Enter banner subtitle"
                  rows={2}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="image">Banner Image</Label>
                
                {/* File Upload Section */}
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      <Upload className="mr-2 h-4 w-4" />
                      {isUploading ? "Uploading..." : "Select Image"}
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    {uploadedImage && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleRemoveImage}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  
                  {/* Image Preview */}
                  {uploadedImage && (
                    <div className="border rounded-lg p-2">
                      <img
                        src={uploadedImage}
                        alt="Banner preview"
                        className="w-full h-32 object-cover rounded"
                      />
                    </div>
                  )}
                  
                  {/* Manual URL Input */}
                  <div className="text-sm text-gray-600">Or enter image URL manually:</div>
                  <Input
                    id="image"
                    value={formData.image}
                    onChange={(e) => setFormData(prev => ({ ...prev, image: e.target.value }))}
                    placeholder="/banner-image.jpg or https://example.com/image.jpg"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="color">Background Color</Label>
                <Select value={formData.color} onValueChange={(value) => setFormData(prev => ({ ...prev, color: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select color" />
                  </SelectTrigger>
                  <SelectContent>
                    {colorOptions.map((color) => (
                      <SelectItem key={color.value} value={color.value}>
                        <div className="flex items-center space-x-2">
                          <div className={`w-4 h-4 rounded ${color.preview}`}></div>
                          <span>{color.label}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="order">Display Order</Label>
                <Input
                  id="order"
                  type="number"
                  min="1"
                  max={bannersList.length + 1}
                  value={formData.order}
                  onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) }))}
                  required
                />
              </div>
              
              {/* Preview */}
              <div className="space-y-2">
                <Label>Preview</Label>
                <div className="border rounded-lg p-4 bg-gray-50">
                  <div className={`w-full h-32 bg-gradient-to-r ${formData.color} flex items-center justify-center rounded-lg relative overflow-hidden`}>
                    {/* Background Image */}
                    {formData.image && (
                      <div 
                        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                        style={{
                          backgroundImage: formData.image.startsWith('data:') || formData.image.startsWith('http') 
                            ? `url(${formData.image})` 
                            : `url(${formData.image})`
                        }}
                      />
                    )}
                    {/* Overlay for better text readability */}
                    <div className="absolute inset-0 bg-black bg-opacity-30" />
                    {/* Content */}
                    <div className="text-center text-white z-10 relative">
                      <h3 className="text-lg font-bold mb-1">{formData.title || "Banner Title"}</h3>
                      <p className="text-sm">{formData.subtitle || "Banner subtitle"}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingBanner ? "Update" : "Create"} Banner
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Banners</CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBanners}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Banners</CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeBanners}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Inactive Banners</CardTitle>
            <Image className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBanners - activeBanners}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search Banners</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search banners..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Banners Table */}
      <Card>
        <CardHeader>
          <CardTitle>Banners ({filteredBanners.length})</CardTitle>
          <CardDescription>
            Manage all promotional banners
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Preview</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Subtitle</TableHead>
                <TableHead>Color</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBanners
                .sort((a, b) => a.order - b.order)
                .map((banner) => (
                <TableRow key={banner.id}>
                  <TableCell>
                    <div className={`w-16 h-10 bg-gradient-to-r ${banner.color} rounded flex items-center justify-center`}>
                      <span className="text-white text-xs font-bold">#{banner.order}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{banner.title}</TableCell>
                  <TableCell className="max-w-xs truncate">{banner.subtitle}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <div className={`w-4 h-4 rounded bg-gradient-to-r ${banner.color}`}></div>
                      <span className="text-sm capitalize">
                        {colorOptions.find(c => c.value === banner.color)?.label}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReorder(banner.id, 'up')}
                        disabled={banner.order === 1}
                      >
                        <ArrowUpDown className="h-3 w-3 rotate-180" />
                      </Button>
                      <span className="text-sm font-medium">{banner.order}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReorder(banner.id, 'down')}
                        disabled={banner.order === bannersList.length}
                      >
                        <ArrowUpDown className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={banner.isActive ? "default" : "secondary"}>
                      {banner.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(banner)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the banner
                              "{banner.title}".
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(banner.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default BannerManagement
