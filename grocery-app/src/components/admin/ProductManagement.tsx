import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { fetchCategories } from "@/api/categories";
 // adjust path to where your API file is
 // adjust path if needed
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
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "@/api/products";

// ProductDTO matches backend
interface ProductDTO {
  id?: number;
  name: string;
  price: number | null;
  originalPrice?: number | null;
  rating?: number | null;
  stockQuantity?: number | null;
  categoryName?: string;
  description?: string;
  badge?: string;
  image?: string;
}

// Product used in frontend UI
interface Product {
  id: number;
  name: string;
  category: string; // use categoryName as slug
  price: number;
  originalPrice?: number;
  rating: number;
  stock: number;
  image: string;
  badge?: string;
  description?: string;
  isActive: boolean; // frontend only
}

type FormDataType = {
  name: string;
  category: string;
  price: string;
  originalPrice: string;
  rating: string;
  imageFile: File | null;
  imagePreview: string;
  badge: string;
  description: string;
  stock: string;
  isActive: boolean;
};

interface Category {
  id: number;
  name: string;
  slug: string;
}



const ProductManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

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
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const revokeIfBlob = (url?: string) => {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  };

  const resetForm = () => {
    revokeIfBlob(formData.imagePreview);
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
    });
    setEditingProduct(null);
    setIsDialogOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Load categories
 useEffect(() => {
  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      console.log("Raw categories fetched from API:", data); // ✅ log raw data

      const formatted: Category[] = Array.isArray(data)
        ? data.map((c: any) => ({
            id: c.id,
            name: c.name ?? "Unknown",
            slug: c.slug ?? c.name.toLowerCase().replace(/\s+/g, "-"),
          }))
        : [];

      console.log("Formatted categories:", formatted); // ✅ log mapped categories
      setCategories(formatted);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      alert("Failed to fetch categories.");
    }
  };
  loadCategories();
}, []);

// const loadProducts = async () => {
//   try {
//     // const data: ProductDTO[] = await getProducts(); // fetch from API
//     console.log("Raw products fetched from API:", data);

//     const mappedProducts: Product[] = data.map((p) => {
//       const cat = categories.find((c) => c.name === p.categoryName);

//       return {
//         id: p.id ?? 0,
//         name: p.name ?? "Unknown",
//         category:
//           cat?.slug ??
//           p.categoryName?.toLowerCase().replace(/\s+/g, "-") ??
//           "uncategorized",
//         price: p.price ?? 0,
//         originalPrice: p.originalPrice ?? undefined,
//         rating: p.rating ?? 0,
//         stock: p.stockQuantity ?? 0,
//         image: getViewUrl(p.image),
//         badge: p.badge,
//         description: p.description ?? "",
//         isActive: true,
//       };
//     });

//     console.log("Mapped products for frontend state:", mappedProducts);
//     setProducts(mappedProducts);
//   } catch (error) {
//     console.error("Failed to fetch products:", error);
//     alert("Failed to fetch products. Check console.");
//   }
// };



// Call on component mount
useEffect(() => {
  // loadProducts();
}, []);

// Update filteredProducts whenever products or filters change
// Update filteredProducts whenever products, searchTerm, or categoryFilter change
useEffect(() => {
  let updated = [...products];

  // Filter by search term
  if (searchTerm.trim() !== "") {
    updated = updated.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  // Filter by category
  if (categoryFilter !== "all") {
    updated = updated.filter((p) => {
      const cat = categories.find(c => c.name === p.category || c.slug === p.category);
      return cat?.slug === categoryFilter;
    });
  }

  setFilteredProducts(updated);
}, [products, searchTerm, categoryFilter, categories]);



  // Load products
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const selectedCategory = categories.find(c => c.slug === formData.category);
  if (!selectedCategory) {
    alert("Please select a valid category");
    return;
  }

  const payload = {
    name: formData.name,
    price: Number(formData.price),
    originalPrice: formData.originalPrice ? Number(formData.originalPrice) : undefined,
    rating: formData.rating ? Number(formData.rating) : 0,
    stockQuantity: formData.stock ? Number(formData.stock) : 0,
    badge: formData.badge || "",
    description: formData.description || "",
    category: { id: selectedCategory.id, name: selectedCategory.name },
    imageFile: formData.imageFile, // File object
  };

  try {
    let response;

    // if (editingProduct) {
    //   // ✅ Update existing product
    //   response = await updateProduct(editingProduct.id, payload);
    //   console.log("✅ Product updated successfully:", response);
    // } else {
    //   // ✅ Create new product
    //   response = await createProduct(payload);
    //   console.log("✅ Product created successfully:", response);
    // }

    // await loadProducts(); // Refresh products list
    resetForm();
  } catch (error: any) {
    console.error("❌ Failed to save product:", error.response?.data || error.message);
    alert("Error saving product. Check console for details.");
  }
};



  const handleEdit = (product: Product) => {
  setFormData({
    name: product.name,
    category: product.category,
    price: product.price.toString(),
    originalPrice: product.originalPrice?.toString() || "",
    rating: product.rating.toString(),
    imageFile: null,
    imagePreview: getViewUrl(product.image), // ✅ use helper
    badge: product.badge || "",
    description: product.description || "",
    stock: product.stock.toString(),
    isActive: product.isActive,
  });
  setEditingProduct(product);
  setIsDialogOpen(true);
};


 const handleDelete = async (id: number) => {
  if (!confirm("Are you sure you want to delete this product?")) return;

  try {
    const success = await deleteProduct(id);
    if (success) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      console.log(`✅ Product ${id} deleted`);
    } else {
      alert("❌ Failed to delete product. Check console for details.");
    }
  } catch (error: any) {
    console.error(`❌ Error deleting product ${id}:`, error.response?.data || error.message);
    alert("❌ Failed to delete product. Check console for details.");
  }
};



  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    setIsUploading(true);
    revokeIfBlob(formData.imagePreview);
    const previewUrl = URL.createObjectURL(file);
    setFormData((prev) => ({ ...prev, imageFile: file, imagePreview: previewUrl }));
    setIsUploading(false);
  };

  const handleRemoveImage = () => {
    revokeIfBlob(formData.imagePreview);
    setFormData((prev) => ({ ...prev, imageFile: null, imagePreview: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

 const getCategoryName = (slug: string) => {
  const found = categories.find((c: Category) => c.slug === slug);
  return found ? found.name : slug;
};

const getViewUrl = (image?: string) => {
  if (!image) return "/placeholder.jpg"; // default

  // Already a full URL or base64
  if (image.startsWith("http") || image.startsWith("data:")) return image;

  // Remove leading "/uploads/" if present
  const fileName = image.replace(/^\/?uploads\//, "").trim();

  const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";

  return `${baseUrl}/file/download/${fileName}`;
};


return (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
        <p className="text-sm text-gray-600">Manage your product inventory</p>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button
            onClick={() => {
              resetForm()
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

          <form
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  required
                >
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.slug}>
                        {cat.name}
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
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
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
                  onChange={(e) => setFormData(prev => ({ ...prev, originalPrice: e.target.value }))}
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
                  onChange={(e) => setFormData(prev => ({ ...prev, rating: e.target.value }))}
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
                  onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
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
                onChange={(e) => setFormData(prev => ({ ...prev, badge: e.target.value }))}
                placeholder="e.g., 20% OFF"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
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
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.id} value={cat.slug}>
                  {cat.name}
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
              {/* <TableHead>Status</TableHead> */}
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.map(product => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex items-center space-x-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 object-cover rounded"
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.jpg"; }}
                    />
                    <div>
                      <div className="font-medium">{product.name}</div>
                      {product.badge && <Badge variant="secondary" className="text-xs">{product.badge}</Badge>}
                    </div>
                  </div>
                </TableCell>

                <TableCell className="capitalize">{getCategoryName(product.category)}</TableCell>

                <TableCell>
                  <div>
                    <div className="font-medium">₹{product.price?.toFixed(2) ?? '0.00'}</div>
                    {product.originalPrice != null && (
                      <div className="text-sm text-gray-500 line-through">₹{product.originalPrice.toFixed(2)}</div>
                    )}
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

                {/* <TableCell>
                  <Badge variant={product.isActive ? "default" : "secondary"}>{product.isActive ? "Active" : "Inactive"}</Badge>
                </TableCell> */}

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
