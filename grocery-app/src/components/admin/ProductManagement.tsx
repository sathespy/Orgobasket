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
import { Plus, Edit, Trash2, Search, Upload, X, Eye, MoreVertical, PlusCircle } from "lucide-react";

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
  createVariant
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
  price: string;
  mrp: string;
  stockQty: string;
  rating: string;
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
  const [isVariantDialogOpen, setIsVariantDialogOpen] = useState(false);
  const [variantProductId, setVariantProductId] = useState<number | null>(null);

  const [formData, setFormData] = useState<FormDataType>({
    name: "",
    description: "",
    section: "",
    isActive: true,
    categoryId: 0,
  });

  const [variantForm, setVariantForm] = useState<VariantFormType>({
    variantName: "",
    price: "",
    mrp: "",
    stockQty: "",
    rating: "",
    images: [],
  });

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
      price: "",
      mrp: "",
      stockQty: "",
      rating: "",
      images: [],
    });
    setVariantProductId(null);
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
      const { products } = await getAllProducts(0, 100); // get first 100 products
      // console.log("Raw products fetched from API:", products);
      setProducts(products); // directly use API response
    } catch (error) {
      console.error("Failed to fetch products:", error);
      alert("Failed to fetch products. Check console.");
    }
  };

  // Load categories
  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  // Update filteredProducts whenever products or filters change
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
      updated = updated.filter((p) => p.categoryId === Number(categoryFilter));

    }

    setFilteredProducts(updated);
  }, [products, searchTerm, categoryFilter, categories]);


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

      await loadProducts();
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
          loadProducts();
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
  const handleVariantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // basic validation
    if (!variantProductId) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Missing product id for variant.",
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    if (!variantForm.variantName.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Variant name is required.",
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    if (!variantForm.price || Number.isNaN(Number(variantForm.price))) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Valid price is required.",
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    if (!variantForm.mrp || Number.isNaN(Number(variantForm.mrp))) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Valid MRP is required.",
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    if (!variantForm.stockQty || Number.isNaN(Number(variantForm.stockQty))) {
      Swal.fire({
        icon: "warning",
        title: "Validation Error",
        text: "Valid stock qty is required.",
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    const payload: VariantDTO = {
      variantName: variantForm.variantName.trim(),
      price: Number(variantForm.price),
      mrp: Number(variantForm.mrp),
      stockQty: Number(variantForm.stockQty),
      rating: variantForm.rating ? Number(variantForm.rating) : undefined,
      images: variantForm.images,
      productId: variantProductId,
    };

    console.log("Varient form ", payload);
    try {
      const created = await createVariant(variantProductId, payload);
      if (created) {
        Swal.fire({
          icon: "success",
          title: "Variant Created",
          text: "Variant has been added successfully.",
          timer: 2000,
          showConfirmButton: false,
        });
        await loadProducts();
        resetVariantForm();
      } else {
        Swal.fire("Error", "Failed to create variant.", "error");
      }
    } catch (err: any) {
      console.error("Error creating variant:", err);
      Swal.fire("Error", "Failed to create variant. Check console.", "error");
    }
  };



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


  const handleRemoveImage = (index: number) => {
    setVariantForm(prev => {
      const newImages = [...prev.images];
      revokeIfBlob(newImages[index]);
      newImages.splice(index, 1);
      return { ...prev, images: newImages };
    });
  };


  // const getCategoryName = (slug: string) => {
  //   const found = categories.find((c: Category) => c.slug === slug);
  //   return found ? found.name : slug;
  // };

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
  const [expandedProducts, setExpandedProducts] = useState<number[]>([]);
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

        {/*Add Varient Dorm */}
        {/* Variant Create Dialog */}
        <Dialog open={isVariantDialogOpen} onOpenChange={setIsVariantDialogOpen}>
          <DialogContent className="sm:max-w-[560px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Variant</DialogTitle>
              <DialogDescription>
                Add variant for product ID: {variantProductId}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleVariantSubmit} className="space-y-6">
              {/* Variant Name */}
              <div className="space-y-2">
                <Label htmlFor="variantName">
                  Variant Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="variantName"
                  value={variantForm.variantName}
                  onChange={(e) =>
                    setVariantForm((prev) => ({ ...prev, variantName: e.target.value }))
                  }
                  placeholder="e.g., 500g Pack"
                  required
                  className="w-full"
                />
              </div>

              {/* Price & MRP & Stock & Rating */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">
                    Price (₹) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={variantForm.price}
                    onChange={(e) =>
                      setVariantForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="mrp">
                    MRP (₹) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="mrp"
                    type="number"
                    step="0.01"
                    value={variantForm.mrp}
                    onChange={(e) =>
                      setVariantForm((prev) => ({ ...prev, mrp: e.target.value }))
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="stockQty">
                    Stock <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="stockQty"
                    type="number"
                    value={variantForm.stockQty}
                    onChange={(e) =>
                      setVariantForm((prev) => ({ ...prev, stockQty: e.target.value }))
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
                      setVariantForm((prev) => ({ ...prev, rating: e.target.value }))
                    }
                  />
                </div>
              </div>

              {/* Images */}
              <div className="space-y-2">
                <Label>Images</Label>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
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

                {/* Preview all selected images */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {variantForm.images.map((img, idx) => (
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
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Footer */}
              <DialogFooter className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={resetVariantForm}>
                  Cancel
                </Button>
                <Button type="submit">Create Variant</Button>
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
                                  <div className="flex space-x-2">
                                    <Button variant="outline" size="sm">
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button variant="outline" size="sm">
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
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
      </Card>
    </div>
  )

}

export default ProductManagement
