import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { fetchCategories } from "@/api/categories";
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
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Plus, Edit, Trash2, Search, Upload, X, Eye, MoreVertical, PlusCircle, MoreHorizontal } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  deleteProduct,
  getAllProducts,
  VariantDTO,
  ProductDTO,
  updateProduct,
  createProduct,
  createVariant,
  deleteVariant,
  updateVariant,
  getProductsByCategory
} from "@/api/products";
import Swal from "sweetalert2";

type FormDataType = {
  name: string;
  description: string;
  section: string;
  isActive: boolean;
  categoryId: number;
};

type VariantFormType = {
  variantName: string;
  price: number;
  mrp: number;
  stockQty: number;
  rating: number;
  images: string[];
};

interface Category {
  id: number;
  name: string;
  slug: string;
}



const ProductManagement: React.FC = () => {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);
  const [editingVariant, setEditingVariant] = useState<VariantDTO | null>(null);
  const [isVariantDialogOpen, setIsVariantDialogOpen] = useState(false);
  const [variantProductId, setVariantProductId] = useState<number | null>(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [formData, setFormData] = useState<FormDataType>({
    name: "",
    description: "",
    section: "",
    isActive: true,
    categoryId: 0,
  });

  const [variantForm, setVariantForm] = useState<VariantFormType>({
    variantName: "",
    price: 0,
    mrp: 0,
    stockQty: 0,
    rating: 0,
    images: [],
  });

  const [expandedProducts, setExpandedProducts] = useState<number[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const revokeIfBlob = (url?: string) => {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  };
  //reset Product
  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      section: "",
      isActive: true,
      categoryId: 0,
    });
    setEditingProduct(null);
    setIsDialogOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  //Reset Varient
  const resetVariantForm = () => {
    setVariantForm({
      variantName: "",
      price: 0,
      mrp: 0,
      stockQty: 0,
      rating: 0,
      images: [],
    });
    setVariantProductId(null);
    setEditingVariant(null);
    setIsVariantDialogOpen(false);
  };
  //Fetch Category
  const loadCategories = async () => {
    try {
      const data = await fetchCategories();
      // console.log("Raw categories fetched from API:", data); // ✅ log raw data

      const formatted: Category[] = Array.isArray(data)
        ? data.map((c: any) => ({
          id: c.id,
          name: c.name ?? "Unknown",
          slug: c.slug ?? c.name.toLowerCase().replace(/\s+/g, "-"),
        }))
        : [];

      // console.log("Formatted categories:", formatted); // ✅ log mapped categories
      setCategories(formatted);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      alert("Failed to fetch categories.");
    }
  };
  //Fetch Product
  const loadProducts = async () => {
    try {
      const res = await getAllProducts(page, 10);
      setProducts(res.products || []);
      setTotalPages(res.totalPages || 1);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };


  // Load categories
  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    setPage(0);
  }, [categoryFilter]);

  // Filter data by category ID
  useEffect(() => {
    load();
  }, [categoryFilter, page]);

  const load = async () => {
    try {
      if (categoryFilter !== "all") {
        const res = await getProductsByCategory(Number(categoryFilter), page, 10);
        setProducts(res.products);
        setTotalPages(res.totalPages);
      } else {
        const res = await getAllProducts(page, 10);
        setProducts(res.products);
        setTotalPages(res.totalPages);
      }
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };

  // Seach Product by name
  useEffect(() => {
    let updated = [...products];
    if (searchTerm.trim()) {
      updated = updated.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredProducts(updated);
  }, [products, searchTerm]);

  // ----------------Product--------------------
  // Save/Edit products
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.categoryId || formData.categoryId === 0) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a valid Category",
        timer: 5000,
        showConfirmButton: false,
      });
      return;
    }

    if (!formData.name.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Product Name is required",
        timer: 5000,
        showConfirmButton: false,
      });
      return;
    }

    if (formData.isActive !== true && formData.isActive !== false) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Please select a Product Status",
        timer: 5000,
        showConfirmButton: false,
      });
      return;
    }

    const payload: ProductDTO = {
      name: formData.name.trim(),
      description: formData.description || "",
      section: formData.section || "",
      isActive: formData.isActive,
      categoryId: formData.categoryId,
    };

    try {
      let response: ProductDTO | null;

      if (editingProduct?.id !== undefined) {
        response = await updateProduct(editingProduct.id, payload);
        if (response) {
          Swal.fire({
            icon: "success",
            title: "Product Updated!",
            text: "Product details have been updated successfully.",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      } else {
        response = await createProduct(payload);
        if (response) {
          Swal.fire({
            icon: "success",
            title: "Product Created!",
            text: "New product has been added successfully.",
            timer: 3000,
            showConfirmButton: false,
          });
        }
      }

      await load();
      resetForm();
    } catch (error: any) {
      console.error("❌ Failed to save product:", error.response?.data || error.message);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save product. Check console for details.",
        timer: 5000,
        showConfirmButton: false,
      });
    }
  };

  //Edit Product
  const handleEdit = (product: ProductDTO) => {
    console.log("Edit Product ", product);
    setFormData({
      name: product.name || "",
      description: product.description || "",
      section: product.section || "",
      isActive: !!product.isActive,
      categoryId: product.categoryId || 0,
    });

    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  // Delet Product
  const handleDelete = async (id: number) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    });

    if (result.isConfirmed) {
      try {
        const success = await deleteProduct(id);
        if (success) {
          Swal.fire("Deleted!", "The product has been deleted.", "success");
          load();
        } else {
          Swal.fire("Error!", "Failed to delete product.", "error");
        }
      } catch (error: any) {
        console.error(`❌ Error deleting product ${id}:`, error.response?.data || error.message);
        Swal.fire("Error!", "Failed to delete product. Check console for details.", "error");
      }
    }
  };


  // -------------Varient------------------------
  // call when user clicks "Create Variant" in menu
  const handleCreateVariant = (product: ProductDTO) => {
    resetVariantForm();
    setVariantProductId(product.id ?? null);
    setIsVariantDialogOpen(true);
  };

  // submit variant to backend
    // ✅ Updated variant submit handler to use FormData (for image upload)
const handleVariantSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  // 🟡 Validate product ID
  if (!editingVariant && !variantProductId) {
    Swal.fire({
      icon: "warning",
      title: "Validation Error",
      text: "Missing product id for variant.",
      timer: 2000,
      showConfirmButton: false,
    });
    return;
  }

  // 🟡 Validate variant name
  if (!variantForm.variantName.trim()) {
    Swal.fire({
      icon: "warning",
      title: "Validation Error",
      text: "Variant name is required.",
      timer: 2000,
      showConfirmButton: false,
    });
    return;
  }

  // 🟢 Prepare form data
  const data = new FormData();
  data.append("variantName", variantForm.variantName.trim());
  data.append("price", String(Number(variantForm.price) || 0));
  data.append("mrp", String(Number(variantForm.mrp) || 0));
  data.append("stockQty", String(Number(variantForm.stockQty) || 0));
  data.append("rating", String(Number(variantForm.rating) || 0));

  // 🟣 Handle file uploads
  if (fileInputRef.current?.files?.length) {
    Array.from(fileInputRef.current.files).forEach((file) => {
      data.append("files", file);
    });
  }

  try {
    let result;

    if (editingVariant) {
      console.log("🟡 Updating existing variant:", editingVariant);
      result = await updateVariant(editingVariant, data);
    } else {
      console.log("🟢 Creating new variant for product:", variantProductId);
      result = await createVariant(variantProductId, data);
    }

    // ✅ Show success message
    if (result) {
      Swal.fire({
        icon: "success",
        title: editingVariant ? "Variant Updated" : "Variant Created",
        timer: 2000,
        showConfirmButton: false,
      });

      await loadProducts();
      resetVariantForm();
    } else {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to save variant.",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  } catch (err) {
    console.error("❌ Error saving variant:", err);
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "Failed to save variant. Check console.",
      timer: 2000,
      showConfirmButton: false,
    });
  }
};



 const handleEditVarient = (variant: VariantDTO) => {
  // console.log("🟡 Editing variant:", variant);

  setVariantForm({
    variantName: variant.variantName || "",
    price: Number(variant.price) || 0,
    mrp: Number(variant.mrp) || 0,
    stockQty: Number(variant.stockQty) || 0,
    rating: Number(variant.rating) || 0,
    images: variant.images || [],
  });

  // ✅ Reset the file input (so user can re-upload if needed)
  if (fileInputRef.current) {
    fileInputRef.current.value = "";
  }

  setEditingVariant(variant.id ?? null);
  setIsVariantDialogOpen(true);
};


  //Delete varient 
  const handleDeleteVarient = async (id: number) => {
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    });

    if (result.isConfirmed) {
      try {
        const success = await deleteVariant(id);
        if (success) {
          Swal.fire("Deleted!", "The variant has been deleted.", "success");
          load();
        } else {
          Swal.fire("Error!", "Failed to delete variant.", "error");
        }
      } catch (error: any) {
        console.error(`❌ Error deleting variant ${id}:`, error.response?.data || error.message);
        Swal.fire("Error!", "Failed to delete variant. Check console for details.", "error");
      }
    }
  };

  //Upload File
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newPreviews: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const previewUrl = URL.createObjectURL(file);
      newPreviews.push(previewUrl);
    }
    // Add new previews to existing images
    setVariantForm(prev => ({
      ...prev,
      images: [...prev.images, ...newPreviews],
    }));
  };
  //Remove img from cart
  const handleRemoveImage = (index: number) => {
    setVariantForm(prev => {
      const newImages = [...prev.images];
      revokeIfBlob(newImages[index]);
      newImages.splice(index, 1);
      return { ...prev, images: newImages };
    });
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

  // View Varient Table 
  const toggleVariants = (productId: number) => {
    setExpandedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
          <p className="text-sm text-gray-600">Manage your product inventory</p>
        </div>
        {/*Add Product Form */}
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
                {editingProduct
                  ? "Update the product information below."
                  : "Fill in the details to create a new product."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* First Row: Category + Product Name */}
              <div className="grid grid-cols-2 gap-4">
                {/* Category */}
                <div className="space-y-2">
                  <Label htmlFor="category">
                    Category <span className="text-red-500">*</span>
                  </Label>

                  <Select
                    value={formData.categoryId ? formData.categoryId.toString() : undefined} // 👈 undefined allows placeholder to show
                    onValueChange={(value) =>
                      setFormData((prev) => ({ ...prev, categoryId: Number(value) }))
                    }
                    required
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select category" /> {/* ✅ Will now show */}
                    </SelectTrigger>

                    <SelectContent>
                      {categories.length > 0 ? (
                        categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>
                            {cat.name}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="none" disabled>
                          No categories found
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>

                {/* Product Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Product Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Enter product name"
                    required
                    className="w-full"
                  />
                </div>
              </div>

              {/* Second Row: Section + Status */}
              <div className="grid grid-cols-2 gap-4">
                {/* Section */}
                <div className="space-y-2">
                  <Label htmlFor="section">Section (Optional)</Label>
                  <select
                    id="section"
                    value={formData.section}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        section: e.target.value.toUpperCase().replace(/\s+/g, "_"),
                      }))
                    }
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring focus:ring-blue-200"
                  >
                    <option value="">Select a section</option>
                    <option value="TOP_SELLING">Top Selling</option>
                    <option value="BEST_DEAL">Best Deal</option>
                    <option value="DAILY_NECESSARY">Daily Necessary</option>
                  </select>
                </div>

                {/* Status */}
                <div className="space-y-2">
                  <Label htmlFor="status">
                    Product Status <span className="text-red-500">*</span>
                  </Label>
                  <select
                    id="status"
                    value={formData.isActive ? "true" : "false"}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        isActive: e.target.value === "true",
                      }))
                    }
                    required
                    className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring focus:ring-blue-200"
                  >
                    <option value="">Select a status</option>
                    <option value="true">Active</option>
                    <option value="false">Deactive</option>
                  </select>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Enter product description"
                  rows={3}
                  className="w-full"
                />
              </div>

              {/* Footer */}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingProduct ? "Update" : "Create"} Product
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Variant Create Dialog */}
        <Dialog open={isVariantDialogOpen} onOpenChange={setIsVariantDialogOpen}>
          <DialogContent className="sm:max-w-[560px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingVariant ? "Edit Variant" : "Create Variant"}
              </DialogTitle>
              <DialogDescription>
                {editingVariant
                  ? `Editing variant ID: ${editingVariant}`
                  : `Add variant for product ID: ${variantProductId}`}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleVariantSubmit} className="space-y-6">
              {/* Variant Name */}
              <div className="space-y-2">
                <Label htmlFor="variantName">Variant Name</Label>
                <Input
                  id="variantName"
                  value={variantForm.variantName}
                  onChange={(e) =>
                    setVariantForm((prev: any) => ({
                      ...prev,
                      variantName: e.target.value,
                    }))
                  }
                  placeholder="e.g., 500g Pack"
                  required
                />
              </div>

              {/* Price, MRP, Stock, Rating */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Price (₹)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={variantForm.price}
                    onChange={(e) =>
                      setVariantForm((prev: any) => ({
                        ...prev,
                        price: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mrp">MRP (₹)</Label>
                  <Input
                    id="mrp"
                    type="number"
                    step="0.01"
                    value={variantForm.mrp}
                    onChange={(e) =>
                      setVariantForm((prev: any) => ({
                        ...prev,
                        mrp: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stockQty">Stock</Label>
                  <Input
                    id="stockQty"
                    type="number"
                    value={variantForm.stockQty}
                    onChange={(e) =>
                      setVariantForm((prev: any) => ({
                        ...prev,
                        stockQty: e.target.value,
                      }))
                    }
                    required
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
                    value={variantForm.rating}
                    onChange={(e) =>
                      setVariantForm((prev: any) => ({
                        ...prev,
                        rating: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label>Images</Label>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    type="button"
                  >
                    <Upload className="mr-2" /> Select Images
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>

                {/* Image Preview */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {variantForm.images.map((img: string, idx: number) => (
                    <div key={idx} className="relative">
                      <img
                        src={img}
                        className="w-24 h-24 object-cover rounded border"
                      />
                      <Button
                        size="xs"
                        variant="destructive"
                        className="absolute top-0 right-0 p-1"
                        onClick={() => handleRemoveImage(idx)}
                        type="button"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer */}
              <DialogFooter className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={resetVariantForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingVariant ? "Update Variant" : "Create Variant"}
                </Button>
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

            <Select
              value={categoryFilter}
              onValueChange={setCategoryFilter}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>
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
                <TableHead>Section</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((product) => (
                <React.Fragment key={product.id}>
                  <TableRow>
                    <TableCell>{product.name}</TableCell>
                    <TableCell className="capitalize">{product.categoryName}</TableCell>
                    <TableCell>{product.section}</TableCell>
                    <TableCell>
                      <Badge variant={product.isActive ? "default" : "destructive"}>
                        {product.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-5 w-5" />
                          </Button>
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end" className="w-44">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            onClick={() => handleEdit(product)}
                            className="cursor-pointer hover:bg-gray-100 flex items-center gap-2"
                          >
                            <Edit className="h-4 w-4 text-blue-500" />
                            Edit Product
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => handleDelete(product.id)}
                            className="cursor-pointer hover:bg-gray-100 flex items-center gap-2"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                            Delete Product
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => toggleVariants(product.id)}
                            disabled={!product.variants?.length}
                            className="cursor-pointer hover:bg-gray-100 flex items-center gap-2"
                          >
                            <Eye className="h-4 w-4 text-green-500" />
                            View Variants
                          </DropdownMenuItem>

                          <DropdownMenuItem
                            onClick={() => handleCreateVariant(product)}
                            className="cursor-pointer hover:bg-gray-100 flex items-center gap-2"
                          >
                            <PlusCircle className="h-4 w-4 text-purple-500" />
                            Create Variant
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>

                  {/* Nested Variant Table */}
                  {expandedProducts.includes(product.id) && product.variants?.length > 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="bg-gray-50">
                        <Table className="ml-6">
                          <TableHeader>
                            <TableRow>
                              <TableHead>Variant Name</TableHead>
                              <TableHead>Price</TableHead>
                              <TableHead>MRP</TableHead>
                              <TableHead>Stock</TableHead>
                              <TableHead>Rating</TableHead>
                              <TableHead>Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {product.variants.map((variant) => (
                              <TableRow key={variant.id}>
                                <TableCell>{variant.variantName}</TableCell>
                                <TableCell>₹{variant.price.toFixed(2)}</TableCell>
                                <TableCell>₹{variant.mrp.toFixed(2)}</TableCell>
                                <TableCell>
                                  <Badge
                                    variant={variant.stockQty < 10 ? "destructive" : "default"}
                                  >
                                    {variant.stockQty} units
                                  </Badge>
                                </TableCell>
                                <TableCell>{variant.rating}</TableCell>
                                <TableCell>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                        <MoreHorizontal className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent align="end" className="w-44">
                                      <DropdownMenuLabel>Variant Actions</DropdownMenuLabel>
                                      <DropdownMenuSeparator />

                                      <DropdownMenuItem
                                        onClick={() => handleEditVarient(variant)}
                                        className="cursor-pointer hover:bg-green-50 flex items-center gap-2"
                                      >
                                        <Edit className="h-4 w-4 text-blue-500" />
                                        Edit Variant
                                      </DropdownMenuItem>

                                      <DropdownMenuItem
                                        onClick={() => handleDeleteVarient(variant.id)}
                                        className="cursor-pointer hover:bg-green-50 flex items-center gap-2"
                                      >
                                        <Trash2 className="h-4 w-4 text-red-500" />
                                        Delete Variant
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableCell>
                    </TableRow>
                  )}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>
        </CardContent>
        <div className="flex justify-between mt-4">
          <Button
            variant="outline"
            disabled={page === 0}
            onClick={() => setPage((prev) => Math.max(0, prev - 1))}
          >
            Previous
          </Button>
          <span>Page {page + 1} of {totalPages}</span>
          <Button
            variant="outline"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </Button>
        </div>
      </Card>
    </div>
  )

}

export default ProductManagement
