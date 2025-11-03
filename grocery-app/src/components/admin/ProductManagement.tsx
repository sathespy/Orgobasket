import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { fetchCategories } from "@/api/categories";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
} from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Edit, Trash2, Search, Upload, X } from "lucide-react";

import { getProducts, createProduct, deleteProduct, createVariant } from "@/api/products";

// ------------------ Types ------------------
interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  stock: number;
  image: string;
  badge?: string;
  description?: string;
  isActive: boolean;
}

type ProductFormData = {
  name: string;
  category: string;
  price: string;
  originalPrice: string;
  rating: string;
  stock: string;
  badge: string;
  description: string;
  imageFile: File | null;
  imagePreview: string;
};

type VariantFormData = {
  variantName: string;
  price: string;
  mrp: string;
  stockQty: string;
  rating: string;
  images: File[];
  imagePreviews: string[];
};

// ------------------ Component ------------------
const ProductManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [variantDialogOpen, setVariantDialogOpen] = useState(false);

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [createdProductId, setCreatedProductId] = useState<number | null>(null);

  const [productForm, setProductForm] = useState<ProductFormData>({
    name: "",
    category: "",
    price: "",
    originalPrice: "",
    rating: "",
    stock: "",
    badge: "",
    description: "",
    imageFile: null,
    imagePreview: "",
  });

  const [variantForm, setVariantForm] = useState<VariantFormData>({
    variantName: "",
    price: "",
    mrp: "",
    stockQty: "",
    rating: "",
    images: [],
    imagePreviews: [],
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const variantFileRef = useRef<HTMLInputElement | null>(null);

  // ------------------ Load Categories ------------------
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories();
        const formatted = Array.isArray(data)
          ? data.map((c: any) => ({
              id: c.id,
              name: c.name ?? "Unknown",
              slug: c.slug ?? c.name.toLowerCase().replace(/\s+/g, "-"),
            }))
          : [];
        setCategories(formatted);
      } catch (error) {
        console.error(error);
        alert("Failed to fetch categories");
      }
    };
    loadCategories();
  }, []);

  // ------------------ Product Form Handlers ------------------
  const resetProductForm = () => {
    setProductForm({
      name: "",
      category: "",
      price: "",
      originalPrice: "",
      rating: "",
      stock: "",
      badge: "",
      description: "",
      imageFile: null,
      imagePreview: "",
    });
    setEditingProduct(null);
    setProductDialogOpen(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedCategory = categories.find((c) => c.slug === productForm.category);
    if (!selectedCategory) {
      alert("Select valid category");
      return;
    }

    const payload = {
      name: productForm.name,
      description: productForm.description,
      price: Number(productForm.price),
      originalPrice: productForm.originalPrice ? Number(productForm.originalPrice) : undefined,
      rating: productForm.rating ? Number(productForm.rating) : 0,
      stockQuantity: productForm.stock ? Number(productForm.stock) : 0,
      badge: productForm.badge || "",
      categoryId:selectedCategory.id,
      imageFile: productForm.imageFile,
    };
    console.log("Product : ",payload);
    try {
      const created = await createProduct(payload);
      console.log("Product Response ",created);
      // setCreatedProductId(created);
      resetProductForm();
      setVariantDialogOpen(true); // Open variant dialog
    } catch (error) {
      console.error(error);
      alert("Failed to create product");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    setProductForm((prev) => ({ ...prev, imageFile: file, imagePreview: previewUrl }));
  };

  const handleRemoveImage = () => {
    setProductForm((prev) => ({ ...prev, imageFile: null, imagePreview: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ------------------ Variant Form Handlers ------------------
  const handleVariantFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    const previews = files.map((f) => URL.createObjectURL(f));
    setVariantForm((prev) => ({ ...prev, images: files, imagePreviews: previews }));
  };

  const handleVariantSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdProductId) {
      alert("Product not created yet");
      return;
    }

    const payload = {
      variantName: variantForm.variantName,
      price: Number(variantForm.price),
      mrp: Number(variantForm.mrp),
      stockQty: Number(variantForm.stockQty),
      rating: variantForm.rating ? Number(variantForm.rating) : 0,
      images: variantForm.images, // File[]
    };

    try {
      await createVariant(createdProductId, payload);
      alert("✅ Variant added successfully");
      setVariantForm({
        variantName: "",
        price: "",
        mrp: "",
        stockQty: "",
        rating: "",
        images: [],
        imagePreviews: [],
      });
      if (variantFileRef.current) variantFileRef.current.value = "";
    } catch (error) {
      console.error(error);
      alert("Failed to create variant");
    }
  };

  // ------------------ Product Delete ------------------
  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure to delete this product?")) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      alert("Deleted successfully");
    } catch (error) {
      console.error(error);
      alert("Failed to delete product");
    }
  };

  const getCategoryName = (slug: string) => {
    const found = categories.find((c) => c.slug === slug);
    return found ? found.name : slug;
  };

  // ------------------ Filter ------------------
  useEffect(() => {
    let filtered = [...products];
    if (searchTerm) {
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }
    if (categoryFilter !== "all") {
      filtered = filtered.filter((p) => p.category === categoryFilter);
    }
    setFilteredProducts(filtered);
  }, [products, searchTerm, categoryFilter]);

  // ------------------ JSX ------------------
  return (
    <div className="space-y-6">
      {/* Header & Add Product */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Management</h1>
          <p className="text-sm text-gray-600">Create products and variants</p>
        </div>

        {/* Product Dialog */}
        <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setProductDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Product</DialogTitle>
              <DialogDescription>Fill in details to create product</DialogDescription>
            </DialogHeader>

            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Product Name</Label>
                  <Input
                    value={productForm.name}
                    onChange={(e) => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={productForm.category}
                    onValueChange={(val) => setProductForm(prev => ({ ...prev, category: val }))}
                    required
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.slug}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Input
                  type="number"
                  placeholder="Price"
                  value={productForm.price}
                  onChange={(e) => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                  required
                />
                <Input
                  type="number"
                  placeholder="Original Price"
                  value={productForm.originalPrice}
                  onChange={(e) => setProductForm(prev => ({ ...prev, originalPrice: e.target.value }))}
                />
                <Input
                  type="number"
                  placeholder="Rating"
                  value={productForm.rating}
                  onChange={(e) => setProductForm(prev => ({ ...prev, rating: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label>Image</Label>
                <div className="flex items-center space-x-2">
                  <Button onClick={() => fileInputRef.current?.click()} variant="outline">
                    <Upload className="mr-2" /> Select Image
                  </Button>
                  <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
                  {productForm.imagePreview && (
                    <Button size="sm" variant="outline" onClick={handleRemoveImage}><X /></Button>
                  )}
                </div>
                {productForm.imagePreview && <img src={productForm.imagePreview} className="w-32 mt-2" />}
              </div>

              <div>
                <Label>Stock</Label>
                <Input
                  type="number"
                  value={productForm.stock}
                  onChange={(e) => setProductForm(prev => ({ ...prev, stock: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label>Badge</Label>
                <Input
                  value={productForm.badge}
                  onChange={(e) => setProductForm(prev => ({ ...prev, badge: e.target.value }))}
                />
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  value={productForm.description}
                  onChange={(e) => setProductForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={resetProductForm}>Cancel</Button>
                <Button type="submit">Create Product</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Variant Dialog */}
      <Dialog open={variantDialogOpen} onOpenChange={setVariantDialogOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Variant</DialogTitle>
            <DialogDescription>Add variant for product ID: {createdProductId}</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleVariantSubmit} className="space-y-4">
            <Input
              placeholder="Variant Name"
              value={variantForm.variantName}
              onChange={(e) => setVariantForm(prev => ({ ...prev, variantName: e.target.value }))}
              required
            />
            <Input
              type="number"
              placeholder="Price"
              value={variantForm.price}
              onChange={(e) => setVariantForm(prev => ({ ...prev, price: e.target.value }))}
              required
            />
            <Input
              type="number"
              placeholder="MRP"
              value={variantForm.mrp}
              onChange={(e) => setVariantForm(prev => ({ ...prev, mrp: e.target.value }))}
              required
            />
            <Input
              type="number"
              placeholder="Stock Quantity"
              value={variantForm.stockQty}
              onChange={(e) => setVariantForm(prev => ({ ...prev, stockQty: e.target.value }))}
              required
            />
            <Input
              type="number"
              placeholder="Rating"
              value={variantForm.rating}
              onChange={(e) => setVariantForm(prev => ({ ...prev, rating: e.target.value }))}
            />

            <div>
              <Label>Images</Label>
              <input type="file" ref={variantFileRef} multiple onChange={handleVariantFileChange} />
              <div className="flex space-x-2 mt-2">
                {variantForm.imagePreviews.map((img, idx) => (
                  <img key={idx} src={img} className="w-16 h-16 object-cover" />
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setVariantDialogOpen(false)}>Close</Button>
              <Button type="submit">Add Variant</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Products Table */}
      <Card>
        <CardHeader>
          <CardTitle>Products ({filteredProducts.length})</CardTitle>
          <CardDescription>Manage your products</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Rating</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>{p.name}</TableCell>
                  <TableCell>{getCategoryName(p.category)}</TableCell>
                  <TableCell>₹{p.price}</TableCell>
                  <TableCell>{p.stock}</TableCell>
                  <TableCell>{p.rating}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm"><Trash2 /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(p.id)}>Delete</AlertDialogAction>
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
  );
};

export default ProductManagement;
