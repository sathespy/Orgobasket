// @ts-nocheck
import { useState, useEffect, useRef } from "react"
import axiosInstance from "@/Service/axiosInstance"
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
// import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import Swal from "sweetalert2";

import {
  Plus, Edit, Trash2, Search, Image, ArrowUpDown, Upload, X,
} from "lucide-react"

const BannerManagement = () => {
  const [bannersList, setBannersList] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingBanner, setEditingBanner] = useState(null)
  const [uploadedImage, setUploadedImage] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [categories, setCategories] = useState([]);

  const fileInputRef = useRef(null)
  const [formData, setFormData] = useState({
    title: "",
    subtitle: "",
    redirectTo: "",
    color: "from-green-400 to-green-600",
    order: 1,
    active: true,
  })

  // 🎨 Color options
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
    { value: "from-cyan-400 to-cyan-600", label: "Cyan", preview: "bg-gradient-to-r from-cyan-400 to-cyan-600" },
  ]

  // 🔹 Load all banners from backend
  useEffect(() => {
    fetchBanners()
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      const res = await axiosInstance.get("/api/categories"); // 🔹 adjust endpoint as per backend
      setCategories(res.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchBanners = async () => {
    try {
      const res = await axiosInstance.get("/banners")
      setBannersList(res.data)
    } catch (err) {
      console.error("Error fetching banners:", err)
    }
  }



  // 🔹 File upload handler
  const handleFileUpload = (event) => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedImage(URL.createObjectURL(file))
      setFormData((prev) => ({ ...prev, file }))
    }
  }

  const handleRemoveImage = () => {
    setUploadedImage(null)
    setFormData((prev) => ({ ...prev, file: null }))
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  // 🔹 Add / Update banner

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = new FormData();
      data.append("title", formData.title);
      data.append("subtitle", formData.subtitle);
      data.append("redirectTo", formData.redirectTo);
      data.append("color", formData.color);
      data.append("order", formData.order);
      data.append("active", formData.active);
      if (formData.file) data.append("file", formData.file);

      // ✅ Blur active element to avoid aria-hidden warning
      if (document.activeElement) {
        document.activeElement.blur();
      }

      // ✅ Close dialog after submit (background stays visible/blurred)
      setIsDialogOpen(false);

      // 🟦 Update or create directly (no confirmation popup)
      if (editingBanner) {
        await axiosInstance.put(`/banners/${editingBanner.id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        Swal.fire({
          icon: "success",
          title: "Updated!",
          text: "Banner updated successfully!",
          timer: 2000,
          showConfirmButton: false,
        });
      } else {
        await axiosInstance.post("/banners", data, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        Swal.fire({
          icon: "success",
          title: "Created!",
          text: "Banner created successfully!",
          timer: 2000,
          showConfirmButton: false,
        });
      }

      fetchBanners();
      resetForm();
    } catch (error) {
      console.error("Error saving banner:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Something went wrong while saving the banner.",
      });
    }
  };



  const handleEdit = (banner) => {
    setEditingBanner(banner);

    // Fill existing form values
    setFormData({
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      redirectTo: banner.redirectTo || "",
      color: banner.color || "",
      order: banner.order || 0,
      active: banner.active ?? true,
    });

    // ✅ Use your getViewUrl() function to resolve backend image
    if (banner.image) {
      setUploadedImage(getViewUrl(banner.image));
    } else {
      setUploadedImage(null);
    }

    // Open dialog
    setIsDialogOpen(true);
  };


  const handleDelete = async (id) => {
    Swal.fire({
      title: "Are you sure?",
      text: "Do you really want to delete this banner?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axiosInstance.delete(`/banners/${id}`);
          Swal.fire({
            icon: "success",
            title: "Deleted!",
            text: "Banner deleted successfully!",
            timer: 2000,
            showConfirmButton: false,
          });
          fetchBanners();
        } catch (err) {
          console.error("Error deleting banner:", err);
          Swal.fire({
            icon: "error",
            title: "Error!",
            text: "Something went wrong while deleting the banner.",
          });
        }
      }
    });
  };

  const resetForm = () => {
    setFormData({
      title: "",
      subtitle: "",
      color: "from-green-400 to-green-600",
      order: bannersList.length + 1,
      active: true,
    })
    setEditingBanner(null)
    setUploadedImage(null)
    setIsDialogOpen(false)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const filteredBanners = bannersList.filter(
    (b) =>
      b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.subtitle && b.subtitle.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const activeBanners = bannersList.filter((b) => b.active).length
  const totalBanners = bannersList.length


  // frontend: BannerManagement.tsx
  const handleReorder = async (id, direction) => {
    const index = bannersList.findIndex((b) => b.id === id);
    if (index === -1) return;

    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= bannersList.length) return;

    // Clone and swap
    const newList = [...bannersList];
    [newList[index], newList[swapIndex]] = [newList[swapIndex], newList[index]];

    // ✅ Reassign sequential orders
    const reordered = newList.map((b, i) => ({ ...b, order: i + 1 }));

    setBannersList(reordered);

    try {
      // ✅ Send entire updated order list to backend
      await axiosInstance.put(`/banners/reorder`, { orders: reordered });
    } catch (err) {
      console.error("Error reordering banner:", err);
    }
  };




  // Helper function (place this above return)
  const getViewUrl = (image?: string) => {
    if (!image) return "/placeholder.jpg"; // default placeholder
    if (image.startsWith("http") || image.startsWith("data:")) return image;
    const fileName = image.replace(/^\/?uploads\//, "").trim();
    const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:50013/backend";
    return `${baseUrl}/file/download/${fileName}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Banner Management</h1>
          <p className="text-sm text-gray-600">Manage promotional banners displayed on the homepage</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="mr-2 h-4 w-4" /> Add Banner
            </Button>
          </DialogTrigger>

          <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingBanner ? "Edit Banner" : "Add New Banner"}</DialogTitle>
              <DialogDescription>
                {editingBanner
                  ? "Update the banner information below."
                  : "Fill in the details to create a new promotional banner."}
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="title">Banner Title</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Enter banner title"
                  required
                />
              </div>

              {/* Subtitle */}
              <div className="space-y-2">
                <Label htmlFor="subtitle">Banner Subtitle</Label>
                <Textarea
                  id="subtitle"
                  value={formData.subtitle}
                  onChange={(e) => setFormData((p) => ({ ...p, subtitle: e.target.value }))}
                  placeholder="Enter banner subtitle"
                  rows={2}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="redirectto">Redirect To Category</Label>
                <select
                  id="redirectto"
                  value={formData.redirectTo}
                  onChange={(e) => setFormData((p) => ({ ...p, redirectTo: e.target.value }))}
                  className="w-full border rounded-md p-2"
                  required
                >

                  <option value="">Select Category</option>
                  <option value="all">All Products</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>


              {/* Image Upload */}
              <div className="space-y-2">
                <Label htmlFor="image">Banner Image</Label>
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
                      <Button type="button" variant="outline" size="sm" onClick={handleRemoveImage}>
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {uploadedImage && (
                    <div className="border rounded-lg p-2">
                      <img
                        src={uploadedImage}
                        alt="Banner preview"
                        className="w-full h-32 object-cover rounded"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Color Selection (Hidden)
      <div className="space-y-2">
        <Label htmlFor="color">Background Color</Label>
        <Select
          value={formData.color}
          onValueChange={(v) => setFormData((p) => ({ ...p, color: v }))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select color" />
          </SelectTrigger>
          <SelectContent>
            {colorOptions.map((c) => (
              <SelectItem key={c.value} value={c.value}>
                <div className="flex items-center space-x-2">
                  <div className={`w-4 h-4 rounded ${c.preview}`}></div>
                  <span>{c.label}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      */}

              {/* Order */}
              <div className="space-y-2">
                <Label htmlFor="order">Display Order</Label>
                <Input
                  id="order"
                  type="number"
                  min="1"
                  value={formData.order}
                  onChange={(e) => setFormData((p) => ({ ...p, order: parseInt(e.target.value) }))}
                  required
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit">{editingBanner ? "Update" : "Create"} Banner</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

      </div>

      {/* Stats */}
      {/* <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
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
      </div> */}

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

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle>Banners ({filteredBanners.length})</CardTitle>
          <CardDescription>Manage all promotional banners</CardDescription>
        </CardHeader>

        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Preview</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Subtitle</TableHead>
                {/* <TableHead>Color</TableHead> */}
                <TableHead>Order</TableHead>
                {/* <TableHead>Status</TableHead> */}
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {filteredBanners
                .sort((a, b) => a.order - b.order)
                .map((banner, index) => (
                  <TableRow key={banner.id}>
                    {/* 🖼️ Image Preview */}
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <img
                          src={getViewUrl(banner.image)}
                          alt={banner.title}
                          className="w-16 h-10 object-cover rounded border"
                          onError={(e) => (e.currentTarget.src = "/placeholder.jpg")}
                        />
                      </div>
                    </TableCell>

                    <TableCell>{banner.title}</TableCell>

                    <TableCell className="max-w-xs truncate">{banner.subtitle}</TableCell>

                    {/* 
              <TableCell>
                <div className="flex items-center space-x-2">
                  <div className={`w-4 h-4 rounded bg-gradient-to-r ${banner.color}`}></div>
                  <span className="text-sm capitalize">
                    {colorOptions.find((c) => c.value === banner.color)?.label}
                  </span>
                </div>
              </TableCell>
              */}

                    {/* Order with up/down arrows */}
                    <TableCell>
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReorder(banner.id, "up")}
                          disabled={index === 0}
                        >
                          <ArrowUpDown className="h-3 w-3 rotate-180" />
                        </Button>

                        <span className="text-sm font-medium">{banner.order}</span>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReorder(banner.id, "down")}
                          disabled={index === bannersList.length - 1}
                        >
                          <ArrowUpDown className="h-3 w-3" />
                        </Button>

                      </div>
                    </TableCell>

                    {/* 
              <TableCell>
                <Badge variant={banner.active ? "default" : "secondary"}>
                  {banner.active ? "Active" : "Inactive"}
                </Badge>
              </TableCell>
              */}

                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm" onClick={() => handleEdit(banner)}>
                          <Edit className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(banner.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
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
