import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Search, Edit, Trash2, Mail, Phone, MapPin, Calendar, ShoppingBag, Coins, Plus, Minus } from "lucide-react"
import { sampleUserWallets, addCoins, deductCoins, formatCoinAmount, CoinTransaction, UserWallet } from "./coin-system"

interface Customer {
  id: number
  name: string
  email: string
  phone: string
  address: string
  joinDate: string
  totalOrders: number
  totalSpent: number
  lastOrderDate?: string
  isActive: boolean
}

const CustomerManagement = () => {
  const [userWallets, setUserWallets] = useState<UserWallet[]>(sampleUserWallets)
  const [customers, setCustomers] = useState<Customer[]>([
    {
      id: 1,
      name: "John Doe",
      email: "john@example.com",
      phone: "+91 98765 43210",
      address: "123 Main St, City, State 12345",
      joinDate: "2024-01-01",
      totalOrders: 5,
      totalSpent: 1250,
      lastOrderDate: "2024-01-15",
      isActive: true
    },
    {
      id: 2,
      name: "Jane Smith",
      email: "jane@example.com",
      phone: "+91 98765 43211",
      address: "456 Oak Ave, City, State 12345",
      joinDate: "2024-01-05",
      totalOrders: 3,
      totalSpent: 890,
      lastOrderDate: "2024-01-14",
      isActive: true
    },
    {
      id: 3,
      name: "Mike Johnson",
      email: "mike@example.com",
      phone: "+91 98765 43212",
      address: "789 Pine Rd, City, State 12345",
      joinDate: "2024-01-10",
      totalOrders: 2,
      totalSpent: 450,
      lastOrderDate: "2024-01-13",
      isActive: true
    },
    {
      id: 4,
      name: "Sarah Wilson",
      email: "sarah@example.com",
      phone: "+91 98765 43213",
      address: "321 Elm St, City, State 12345",
      joinDate: "2024-01-12",
      totalOrders: 1,
      totalSpent: 200,
      lastOrderDate: "2024-01-12",
      isActive: true
    },
    {
      id: 5,
      name: "David Brown",
      email: "david@example.com",
      phone: "+91 98765 43214",
      address: "654 Maple Dr, City, State 12345",
      joinDate: "2023-12-20",
      totalOrders: 0,
      totalSpent: 0,
      isActive: false
    }
  ])

  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [coinDialogOpen, setCoinDialogOpen] = useState(false)
  const [selectedCustomerForCoins, setSelectedCustomerForCoins] = useState<Customer | null>(null)
  const [coinAmount, setCoinAmount] = useState("")
  const [coinAction, setCoinAction] = useState<'add' | 'deduct'>('add')
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    isActive: true
  })

  const filteredCustomers = customers.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.phone.includes(searchTerm)
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (editingCustomer) {
      // Update existing customer
      setCustomers(prev => prev.map(customer => 
        customer.id === editingCustomer.id 
          ? { ...customer, ...formData }
          : customer
      ))
    } else {
      // Add new customer
      const newCustomer: Customer = {
        ...formData,
        id: Math.max(...customers.map(c => c.id)) + 1,
        joinDate: new Date().toISOString().split('T')[0],
        totalOrders: 0,
        totalSpent: 0
      }
      setCustomers(prev => [...prev, newCustomer])
    }
    
    resetForm()
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      isActive: customer.isActive
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (id: number) => {
    setCustomers(prev => prev.filter(customer => customer.id !== id))
  }

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      phone: "",
      address: "",
      isActive: true
    })
    setEditingCustomer(null)
    setIsDialogOpen(false)
  }

  const handleCoinAction = (customer: Customer) => {
    setSelectedCustomerForCoins(customer)
    setCoinAmount("")
    setCoinAction('add')
    setCoinDialogOpen(true)
  }

  const processCoinTransaction = () => {
    if (!selectedCustomerForCoins || !coinAmount) return
    
    const amount = parseInt(coinAmount)
    if (amount <= 0) return

    if (coinAction === 'add') {
      setUserWallets(prev => addCoins(selectedCustomerForCoins.id, amount, prev))
    } else {
      setUserWallets(prev => deductCoins(selectedCustomerForCoins.id, amount, prev))
    }
    
    setCoinDialogOpen(false)
    setCoinAmount("")
    setSelectedCustomerForCoins(null)
  }

  const getCustomerCoinBalance = (customerId: number): number => {
    const wallet = userWallets.find(w => w.userId === customerId)
    return wallet?.coinBalance || 0
  }

  const totalCustomers = customers.length
  const activeCustomers = customers.filter(c => c.isActive).length
  const totalRevenue = customers.reduce((sum, customer) => sum + customer.totalSpent, 0)
  const averageOrderValue = customers.reduce((sum, customer) => sum + customer.totalSpent, 0) / 
    customers.reduce((sum, customer) => sum + customer.totalOrders, 0) || 0
  const totalCoinsInCirculation = userWallets.reduce((sum, wallet) => sum + wallet.coinBalance, 0)
  const customersWithCoins = userWallets.filter(w => w.coinBalance > 0).length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-sm text-gray-600">Manage your customer database</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          {/* <DialogTrigger asChild>
            <Button onClick={resetForm}>
              Add Customer
            </Button>
          </DialogTrigger> */}
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingCustomer ? "Edit Customer" : "Add New Customer"}
              </DialogTitle>
              <DialogDescription>
                {editingCustomer 
                  ? "Update the customer information below." 
                  : "Fill in the details to create a new customer."
                }
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter customer name"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="customer@example.com"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+91 98765 43210"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Enter customer address"
                  required
                />
              </div>
              
              <DialogFooter>
                <Button type="button" variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCustomer ? "Update" : "Create"} Customer
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCustomers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeCustomers}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{Math.round(averageOrderValue)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Coins</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCoinsInCirculation}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customers with Coins</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{customersWithCoins}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Search Customers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Customers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customers ({filteredCustomers.length})</CardTitle>
          <CardDescription>
            Manage all customers in your database
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Orders</TableHead>
                {/* <TableHead>Total Spent</TableHead> */}
                <TableHead>Coin Balance</TableHead>
                <TableHead>Join Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{customer.name}</div>
                      <div className="text-sm text-gray-500">ID: #{customer.id}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Mail className="mr-2 h-3 w-3" />
                        {customer.email}
                      </div>
                      <div className="flex items-center text-sm">
                        <Phone className="mr-2 h-3 w-3" />
                        {customer.phone}
                      </div>
                      <div className="flex items-center text-sm">
                        <MapPin className="mr-2 h-3 w-3" />
                        {customer.address}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{customer.totalOrders}</div>
                      {customer.lastOrderDate && (
                        <div className="text-sm text-gray-500">
                          Last: {customer.lastOrderDate}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  {/* <TableCell>
                    <div className="font-medium">₹{customer.totalSpent}</div>
                  </TableCell> */}
                  <TableCell>
                    <div className="flex items-center">
                      <Coins className="mr-2 h-4 w-4 text-yellow-500" />
                      <span className="font-medium">{getCustomerCoinBalance(customer.id)}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Calendar className="mr-2 h-3 w-3" />
                      {customer.joinDate}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={customer.isActive ? "default" : "secondary"}>
                      {customer.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(customer)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleCoinAction(customer)}
                      >
                        <Coins className="h-4 w-4" />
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
                              This action cannot be undone. This will permanently delete the customer
                              "{customer.name}" and all their data.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(customer.id)}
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

      {/* Coin Management Dialog */}
      <Dialog open={coinDialogOpen} onOpenChange={setCoinDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Manage Coins</DialogTitle>
            <DialogDescription>
              {selectedCustomerForCoins && `Manage coins for ${selectedCustomerForCoins.name}`}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Current Balance</Label>
              <div className="flex items-center space-x-2">
                <Coins className="h-5 w-5 text-yellow-500" />
                <span className="text-lg font-medium">
                  {selectedCustomerForCoins && getCustomerCoinBalance(selectedCustomerForCoins.id)} coins
                </span>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Action</Label>
              <div className="flex space-x-2">
                <Button
                  variant={coinAction === 'add' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCoinAction('add')}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Coins
                </Button>
                <Button
                  variant={coinAction === 'deduct' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCoinAction('deduct')}
                >
                  <Minus className="mr-2 h-4 w-4" />
                  Deduct Coins
                </Button>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="coinAmount">Amount</Label>
              <Input
                id="coinAmount"
                type="number"
                value={coinAmount}
                onChange={(e) => setCoinAmount(e.target.value)}
                placeholder="Enter coin amount"
                min="1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCoinDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={processCoinTransaction} disabled={!coinAmount || parseInt(coinAmount) <= 0}>
              {coinAction === 'add' ? 'Add' : 'Deduct'} Coins
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CustomerManagement
