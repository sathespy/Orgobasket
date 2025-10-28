import { useState, useEffect } from "react"
import axiosInstance from "@/Service/axiosInstance" 
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Edit, Trash2, UserPlus, User } from "lucide-react"

interface AdminUser {
  id: number
  adminName: string
  adminMail: string
  adminPass?: string
}

const AdminUserManagement = () => {
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null)
  const [formData, setFormData] = useState({
    adminName: "",
    adminMail: "",
    adminPass: ""
  })
  const [loading, setLoading] = useState(false)

  // ✅ Fetch all admin users
  const fetchAdmins = async () => {
    try {
      const response = await axiosInstance.get("/api/admin/getall")
      console.log(response.data)
      setAdminUsers(response.data)
    } catch (error) {
      console.error("Error fetching admins:", error)
    }
  }

  useEffect(() => {
    fetchAdmins()
  }, [])

  // ✅ Create or Update Admin
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingUser) {
        // Update existing admin (can be done by ID if backend supports PUT)
        const updatedUser = { ...editingUser, ...formData }
        await axiosInstance.post("/api/admin/save", updatedUser)
      } else {
        await axiosInstance.post("/api/admin/save", formData)
      }

      fetchAdmins()
      resetForm()
    } catch (error: any) {
      console.error("Error saving admin:", error.response?.data || error)
      alert(error.response?.data?.message || "Failed to save admin.")
    } finally {
      setLoading(false)
    }
  }

  // ✅ Edit Admin (prefill dialog)
  const handleEdit = (user: AdminUser) => {
    setEditingUser(user)
    setFormData({
      adminName: user.adminName,
      adminMail: user.adminMail,
      adminPass: ""
    })
    setIsDialogOpen(true)
  }

  // ✅ Delete Admin
  const handleDelete = async (id: number) => {
    try {
      await axiosInstance.delete(`/api/admin/delete/${id}`)
      fetchAdmins()
    } catch (error) {
      console.error("Error deleting admin:", error)
      alert("Failed to delete admin user.")
    }
  }

  // ✅ Filter Users
  const filteredUsers = adminUsers.filter(user => {
    const matchesSearch =
      user.adminName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.adminMail.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  // ✅ Reset Dialog
  const resetForm = () => {
    setFormData({ adminName: "", adminMail: "", adminPass: "" })
    setEditingUser(null)
    setIsDialogOpen(false)
  }

  const totalUsers = adminUsers.length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin User Management</h1>
          <p className="text-sm text-gray-600">Manage admin users</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add Admin User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingUser ? "Edit Admin User" : "Add New Admin User"}</DialogTitle>
              <DialogDescription>
                {editingUser
                  ? "Update the admin user information below."
                  : "Fill in the details to create a new admin user."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="adminName">Name</Label>
                <Input
                  id="adminName"
                  value={formData.adminName}
                  onChange={(e) => setFormData(prev => ({ ...prev, adminName: e.target.value }))}
                  placeholder="Enter name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminMail">Email</Label>
                <Input
                  id="adminMail"
                  type="email"
                  value={formData.adminMail}
                  onChange={(e) => setFormData(prev => ({ ...prev, adminMail: e.target.value }))}
                  placeholder="admin@example.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminPass">Password</Label>
                <Input
                  id="adminPass"
                  type="password"
                  value={formData.adminPass}
                  onChange={(e) => setFormData(prev => ({ ...prev, adminPass: e.target.value }))}
                  placeholder="Enter password"
                  required={!editingUser}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? "Saving..." : editingUser ? "Update" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Admin Users</CardTitle>
          <User className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalUsers}</div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search Admin Users</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Admin Users ({filteredUsers.length})</CardTitle>
          <CardDescription>Manage all admin users</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="font-medium">{user.adminName}</div>
                  </TableCell>
                  <TableCell>{user.adminMail}</TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(user)}>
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
                              This action cannot be undone. This will permanently delete admin{" "}
                              "{user.adminName}".
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(user.id)}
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

export default AdminUserManagement
