import React, { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Search, Upload, X } from "lucide-react"
import {
  topSellingProducts,
  dailySupplyProducts,
  bestDealsProducts,
  freshDealsProducts,
  categories,
} from "@/components/products-data"

interface Product {
  id: number
  name: string
  category: string // slug
  price: number
  originalPrice?: number
  rating: number
  image: string // URL or blob URL
  badge?: string
  description?: string
  stock: number
  isActive: boolean
}

type FormDataType = {
  name: string
  category: string
  price: string
  originalPrice: string
  rating: string
  imageFile: File | null
  imagePreview: string // URL or blob URL
  badge: string
  description: string
  stock: string
  isActive: boolean
}

const ProductManagement: React.FC = () => {
  const allProducts = [...topSellingProducts, ...dailySupplyProducts, ...bestDealsProducts, ...freshDealsProducts]

  const initialProducts: Product[] = allProducts.map((p, idx) => ({
    ...p,
    id: p.id ?? idx + 1,
    description: p.description ?? `Fresh ${p.name.toLowerCase()} delivered daily`,
    stock: Math.floor(Math.random() * 50) + 10,
    isActive: p.isActive ?? true,
  }))

  const [productsList, setProductsList] = useState<Product[]>(initialProducts)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  const [formData, setFormData] = useState<FormDataType>({
    name: "",
    category: "",
    price: "",
    originalPrice: "",
    rating: "",
    imageFile: null,
    imagePreview: "",
    badge: "",
    description: "",
    stock: "",
    isActive: true,
  })

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const filteredProducts = productsList.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const revokeIfBlob = (url?: string) => {
    try {
      if (url && url.startsWith("blob:")) {
        URL.revokeObjectURL(url)
      }
    } catch {
      // ignore
    }
  }

  const resetForm = () => {
    revokeIfBlob(formData.imagePreview)
    setFormData({
      name: "",
      category: "",
      price: "",
      originalPrice: "",
      rating: "",
      imageFile: null,
      imagePreview: "",
      badge: "",
      description: "",
      stock: "",
      isActive: true,
    })
    setEditingProduct(null)
    setIsDialogOpen(false)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.price || !formData.rating || !formData.stock || !formData.category) {
      alert("Please fill required fields: name, category, price, rating, stock")
      return
    }

    const preparedProduct: Product = {
      id: editingProduct ? editingProduct.id : (productsList.length ? Math.max(...productsList.map((p) => p.id)) + 1 : 1),
      name: formData.name,
      category: formData.category,
      price: parseFloat(formData.price),
      originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
      rating: parseFloat(formData.rating),
      image: formData.imagePreview || "/placeholder.jpg",
      badge: formData.badge || undefined,
      description: formData.description || undefined,
      stock: parseInt(formData.stock) || 0,
      isActive: formData.isActive,
    }

    if (editingProduct) {
      if (editingProduct.image && editingProduct.image.startsWith("blob:") && editingProduct.image !== preparedProduct.image) {
        revokeIfBlob(editingProduct.image)
      }
      setProductsList((prev) => prev.map((p) => (p.id === editingProduct.id ? preparedProduct : p)))
    } else {
      setProductsList((prev) => [...prev, preparedProduct])
    }

    resetForm()
  }

  const handleEdit = (product: Product) => {
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price.toString(),
      originalPrice: product.originalPrice?.toString() || "",
      rating: product.rating.toString(),
      imageFile: null,
      imagePreview: product.image || "",
      badge: product.badge || "",
      description: product.description || "",
      stock: product.stock.toString(),
      isActive: product.isActive,
    })
    setEditingProduct(product)
    setIsDialogOpen(true)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleDelete = (id: number) => {
    const prodToDelete = productsList.find((p) => p.id === id)
    if (prodToDelete?.image && prodToDelete.image.startsWith("blob:")) {
      revokeIfBlob(prodToDelete.image)
    }
    setProductsList((prev) => prev.filter((p) => p.id !== id))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    if (!file) return

    setIsUploading(true)
    revokeIfBlob(formData.imagePreview)

    const previewUrl = URL.createObjectURL(file)
    setFormData((prev) => ({ ...prev, imageFile: file, imagePreview: previewUrl }))
    setIsUploading(false)
  }

  const handleRemoveImage = () => {
    revokeIfBlob(formData.imagePreview)
    setFormData((prev) => ({ ...prev, imageFile: null, imagePreview: "" }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const getCategoryName = (slug: string) => {
    const found = categories.find((c) => c.slug === slug || c.name.toLowerCase() === slug)
    return found ? found.name : slug
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
          <p className="text-sm text-gray-600">Manage your product inventory</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={(open) => setIsDialogOpen(open)}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                resetForm()
                setIsDialogOpen(true)
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
              <DialogDescription>
                {editingProduct ? "Update the product information below." : "Fill in the details to create a new product."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData((prev) => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.slug}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="originalPrice">Original Price (₹)</Label>
                  <Input
                    id="originalPrice"
                    type="number"
                    step="0.01"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData((prev) => ({ ...prev, originalPrice: e.target.value }))}
                    placeholder="0.00"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="rating">Rating</Label>
                  <Input
                    id="rating"
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={formData.rating}
                    onChange={(e) => setFormData((prev) => ({ ...prev, rating: e.target.value }))}
                    placeholder="4.5"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="image">Product Image</Label>
                  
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
                        onChange={handleFileChange}
                        className="hidden"
                        required={!editingProduct}
                      />
                      {formData.imagePreview && (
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
                    
                    {formData.imagePreview && (
                      <div className="border rounded-lg p-2">
                        <img
                          src={formData.imagePreview}
                          alt="Product preview"
                          className="w-full h-32 object-cover rounded"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stock">Stock Quantity</Label>
                  <Input
                    id="stock"
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                    placeholder="0"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="badge">Badge (Optional)</Label>
                <Input
                  id="badge"
                  value={formData.badge}
                  onChange={(e) => setFormData((prev) => ({ ...prev, badge: e.target.value }))}
                  placeholder="e.g., 20% OFF"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter product description"
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit">{editingProduct ? "Update" : "Create"} Product</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Products</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input placeholder="Search products..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10" />
              </div>
            </div>

            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Products ({filteredProducts.length})</CardTitle>
          <CardDescription>Manage all products in your store</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <div className="flex items-center space-x-3">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-12 h-12 object-cover rounded"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = "/placeholder.jpg"
                        }}
                      />
                      <div>
                        <div className="font-medium">{product.name}</div>
                        {product.badge && (
                          <Badge variant="secondary" className="text-xs">
                            {product.badge}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="capitalize">{getCategoryName(product.category)}</TableCell>

                  <TableCell>
                    <div>
                      <div className="font-medium">₹{product.price.toFixed(2)}</div>
                      {product.originalPrice && <div className="text-sm text-gray-500 line-through">₹{product.originalPrice.toFixed(2)}</div>}
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant={product.stock < 10 ? "destructive" : "default"}>{product.stock} units</Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center">
                      <span className="text-yellow-500">★</span>
                      <span className="ml-1">{product.rating}</span>
                    </div>
                  </TableCell>

                  <TableCell>
                    <Badge variant={product.isActive ? "default" : "secondary"}>{product.isActive ? "Active" : "Inactive"}</Badge>
                  </TableCell>

                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(product)}>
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
                              This action cannot be undone. This will permanently delete the product "{product.name}".
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(product.id)}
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

export default ProductManagement
