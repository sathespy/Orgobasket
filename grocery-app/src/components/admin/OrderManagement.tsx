import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Search, Eye, Package, Truck, CheckCircle, Clock, XCircle, Coins, Receipt, Printer } from "lucide-react"


interface OrderItem {
  id: number
  name: string
  quantity: number
  price: number
  image: string
}

interface Order {
  id: number
  customerName: string
  customerEmail: string
  customerPhone: string
  items: OrderItem[]
  totalAmount: number
  status: "pending" | "confirmed" | "shipped" | "delivered" | "cancelled"
  orderDate: string
  deliveryDate?: string
  address: string
  paymentMethod: string
  paymentStatus: "pending" | "paid" | "failed"
  refundCoins?: number
  refundedBy?: string
  billGenerated?: boolean
  confirmedAt?: string
}

interface UserCoins {
  userId: number
  userName: string
  userEmail: string
  coinBalance: number
}

const OrderManagement = () => {
  const [userCoins, setUserCoins] = useState<UserCoins[]>([
    { userId: 1, userName: "John Doe", userEmail: "john@example.com", coinBalance: 0 },
    { userId: 2, userName: "Jane Smith", userEmail: "jane@example.com", coinBalance: 0 },
    { userId: 3, userName: "Mike Johnson", userEmail: "mike@example.com", coinBalance: 0 },
    { userId: 4, userName: "Sarah Wilson", userEmail: "sarah@example.com", coinBalance: 0 },
  ])

  const [orders, setOrders] = useState<Order[]>([
    {
      id: 1,
      customerName: "John Doe",
      customerEmail: "john@example.com",
      customerPhone: "+91 98765 43210",
      items: [
        { id: 1, name: "Fresh Red Apples", quantity: 2, price: 120, image: "/red-apples-fresh.jpg" },
        { id: 2, name: "Organic Spinach", quantity: 1, price: 45, image: "/fresh-spinach-organic.jpg" }
      ],
      totalAmount: 285,
      status: "pending",
      orderDate: "2024-01-15",
      address: "123 Main St, City, State 12345",
      paymentMethod: "Credit Card",
      paymentStatus: "paid"
    },
    {
      id: 2,
      customerName: "Jane Smith",
      customerEmail: "jane@example.com",
      customerPhone: "+91 98765 43211",
      items: [
        { id: 3, name: "Full Cream Milk", quantity: 3, price: 65, image: "/milk-bottle-fresh.jpg" },
        { id: 4, name: "Brown Eggs (12)", quantity: 1, price: 85, image: "/brown-eggs-carton.jpg" }
      ],
      totalAmount: 280,
      status: "confirmed",
      orderDate: "2024-01-14",
      address: "456 Oak Ave, City, State 12345",
      paymentMethod: "UPI",
      paymentStatus: "paid"
    },
    {
      id: 3,
      customerName: "Mike Johnson",
      customerEmail: "mike@example.com",
      customerPhone: "+91 98765 43212",
      items: [
        { id: 5, name: "Whole Wheat Bread", quantity: 2, price: 55, image: "/whole-wheat-bread.png" },
        { id: 6, name: "Orange Juice", quantity: 1, price: 95, image: "/orange-juice-bottle.jpg" }
      ],
      totalAmount: 205,
      status: "shipped",
      orderDate: "2024-01-13",
      deliveryDate: "2024-01-16",
      address: "789 Pine Rd, City, State 12345",
      paymentMethod: "Cash on Delivery",
      paymentStatus: "pending"
    },
    {
      id: 4,
      customerName: "Sarah Wilson",
      customerEmail: "sarah@example.com",
      customerPhone: "+91 98765 43213",
      items: [
        { id: 7, name: "Banana Bunch", quantity: 2, price: 40, image: "/fresh-banana-bunch.jpg" },
        { id: 8, name: "Tomatoes (1kg)", quantity: 1, price: 35, image: "/fresh-red-tomatoes.jpg" }
      ],
      totalAmount: 115,
      status: "delivered",
      orderDate: "2024-01-12",
      deliveryDate: "2024-01-15",
      address: "321 Elm St, City, State 12345",
      paymentMethod: "Credit Card",
      paymentStatus: "paid"
    }
  ])

  const [statusFilter, setStatusFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedBillOrder, setSelectedBillOrder] = useState<Order | null>(null)
  const [isBillDialogOpen, setIsBillDialogOpen] = useState(false)

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toString().includes(searchTerm)
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleStatusUpdate = (orderId: number, newStatus: Order["status"]) => {
    if (newStatus === "cancelled") {
      const order = orders.find(o => o.id === orderId)
      if (order && order.status !== "cancelled" && order.paymentStatus === "paid") {
        setOrders(prev => prev.map(o =>
          o.id === orderId
            ? {
              ...o,
              status: newStatus,
              refundCoins: o.totalAmount,
              refundedBy: "system"
            }
            : o
        ))

        const userId = order.customerEmail === "john@example.com" ? 1 :
          order.customerEmail === "jane@example.com" ? 2 :
            order.customerEmail === "mike@example.com" ? 3 : 4

        setUserCoins(prev => prev.map(uc =>
          uc.userId === userId
            ? { ...uc, coinBalance: uc.coinBalance + order.totalAmount }
            : uc
        ))
      } else {
        setOrders(prev => prev.map(o =>
          o.id === orderId ? { ...o, status: newStatus } : o
        ))
      }
    } else if (newStatus === "confirmed") {
      setOrders(prev => prev.map(order =>
        order.id === orderId
          ? {
            ...order,
            status: newStatus,
            billGenerated: true,
            confirmedAt: new Date().toISOString()
          }
          : order
      ))
    } else {
      setOrders(prev => prev.map(order =>
        order.id === orderId
          ? { ...order, status: newStatus }
          : order
      ))
    }
  }

  const printThermalBill = async (order: any) => {
    if (!order) return;

    const { id, orderDate, totalAmount, items } = order;


    const printWindow = window.open("", "_blank", "width=400,height=600");
    if (!printWindow) return;

    const htmlContent = `
  <html>
    <head>
      <title>Bill - ${id}</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        * {
          box-sizing: border-box;
        }
        body {
          width: 80mm;
          margin: 0;
          padding: 6px;
          font-family: 'Courier New', monospace;
          font-size: 11px;
          line-height: 1.2;
          color: #000;
          -webkit-print-color-adjust: exact;
        }
        h2, h3, p {
          margin: 2px 0;
          text-align: center;
        }
        .dashed-line {
          border-top: 1px dashed #000;
          margin: 6px 0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        th, td {
          padding: 2px 0;
          vertical-align: top;
        }
        th {
          text-align: left;
        }
        td:last-child, th:last-child {
          text-align: right;
        }
        img.qr {
          display: block;
          margin: 10px auto;
          width: 90px;
          height: 90px;
        }
        .footer {
          text-align: center;
          font-size: 10px;
          margin-top: 6px;
        }
      </style>
    </head>
    <body>
      <h2>🛒 ORGO BASKET</h2>
      <p>Gubalala Main Road, near Anjunaya Temple</p>
      <p>Karnataka (29)</p>
      <p>Ph: 8431187203</p>
      <p>Email: freshbasket247@gmail.com</p>

      <div class="dashed-line"></div>
      <p><strong>Tax Invoice</strong></p>
      <p>Order No: ${id}</p>
      <p>Date: ${new Date(orderDate).toLocaleDateString()}</p>
      <div class="dashed-line"></div>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Item</th>
            <th>Amt</th>
          </tr>
        </thead>
        <tbody>
          ${items
        .map(
          (item: any, index: number) => `
              <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td>${(item.price * item.quantity).toFixed(2)}</td>
              </tr>`
        )
        .join("")}
        </tbody>
      </table>

      <div class="dashed-line"></div>
      <p><strong>Total:</strong> ₹${totalAmount.toFixed(2)}</p>
      <p><strong>Received:</strong> ₹${totalAmount.toFixed(2)}</p>
      <p><strong>Balance:</strong> ₹0.00</p>
      <div class="dashed-line"></div>

      
      <p>Scan to Pay</p>

      <div class="dashed-line"></div>
      <div class="footer">
        <p><strong>Terms & Conditions</strong></p>
        <p>Goods once sold will not be taken back.</p>
        <p>Thank you for shopping with us!</p>
      </div>
    </body>
  </html>
  `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Ensure print scaling is correct
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      setTimeout(() => printWindow.close(), 500);
    };
  };
  // const handleViewBill = (order: Order) => {
  //   setSelectedBillOrder(order)
  //   setIsBillDialogOpen(true)
  // }

  const handlePrintBill = async (order: Order) => {
    setSelectedBillOrder(order)
    setIsBillDialogOpen(true)
    await printThermalBill(order);
  };


  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "confirmed":
        return <CheckCircle className="h-4 w-4 text-blue-500" />
      case "shipped":
        return <Truck className="h-4 w-4 text-purple-500" />
      case "delivered":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "cancelled":
        return <XCircle className="h-4 w-4 text-red-500" />
      default:
        return <Clock className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusBadge = (status: Order["status"]) => {
    const variants = {
      pending: "secondary",
      confirmed: "default",
      shipped: "default",
      delivered: "default",
      cancelled: "destructive"
    } as const

    return (
      <Badge variant={variants[status]} className="capitalize">
        {status}
      </Badge>
    )
  }

  const getPaymentStatusBadge = (status: Order["paymentStatus"]) => {
    const variants = {
      pending: "secondary",
      paid: "default",
      failed: "destructive"
    } as const

    return (
      <Badge variant={variants[status]} className="capitalize">
        {status}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Order Management</h1>
          <p className="text-sm text-gray-600">Track and manage customer orders</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orders.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.filter(o => o.status === "pending").length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{orders.filter(o => o.status !== "cancelled").reduce((sum, order) => sum + order.totalAmount, 0)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Coins Refunded</CardTitle>
            <Coins className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {orders.filter(o => o.refundCoins).reduce((sum, order) => sum + (order.refundCoins || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Total coins issued as refunds
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardHeader>
          <CardTitle>Orders ({filteredOrders.length})</CardTitle>
          <CardDescription>
            Manage all customer orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Bill</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">#{order.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-sm text-gray-500">{order.customerEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center space-x-2">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-6 h-6 object-cover rounded"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder.jpg'
                            }}
                          />
                          <span className="text-sm">{item.name} x{item.quantity}</span>
                        </div>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">₹{order.totalAmount}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getStatusIcon(order.status)}
                      {getStatusBadge(order.status)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm">{order.paymentMethod}</div>
                      {getPaymentStatusBadge(order.paymentStatus)}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{order.orderDate}</div>
                      {order.deliveryDate && (
                        <div className="text-gray-500">Delivered: {order.deliveryDate}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    {order.status === "confirmed" || order.status === "shipped" || order.status === "delivered" ? (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedBillOrder(order);
                          setIsBillDialogOpen(true);
                        }}
                        className="flex items-center gap-1"
                      >
                        <Printer className="h-4 w-4" /> Print Bill
                      </Button>


                    ) : (
                      <span className="text-sm text-gray-400">N/A</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Order Details - #{order.id}</DialogTitle>
                            <DialogDescription>
                              Complete order information and customer details
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-medium">Customer Information</h4>
                                <div className="text-sm space-y-1">
                                  <div><strong>Name:</strong> {order.customerName}</div>
                                  <div><strong>Email:</strong> {order.customerEmail}</div>
                                  <div><strong>Phone:</strong> {order.customerPhone}</div>
                                  <div><strong>Address:</strong> {order.address}</div>
                                </div>
                              </div>
                              <div>
                                <h4 className="font-medium">Order Information</h4>
                                <div className="text-sm space-y-1">
                                  <div><strong>Order Date:</strong> {order.orderDate}</div>
                                  <div><strong>Delivery Date:</strong> {order.deliveryDate || "Not delivered"}</div>
                                  <div><strong>Payment Method:</strong> {order.paymentMethod}</div>
                                  <div><strong>Total Amount:</strong> ₹{order.totalAmount}</div>
                                  {order.refundCoins && (
                                    <div className="mt-2 p-2 bg-yellow-50 rounded">
                                      <div className="flex items-center space-x-2 text-yellow-800">
                                        <Coins className="h-4 w-4" />
                                        <strong>Refund Issued:</strong> {order.refundCoins} coins
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div>
                              <h4 className="font-medium">Order Items</h4>
                              <div className="space-y-2">
                                {order.items.map((item) => (
                                  <div key={item.id} className="flex items-center justify-between border-b pb-2">
                                    <div className="flex items-center space-x-3">
                                      <img
                                        src={item.image}
                                        alt={item.name}
                                        className="w-10 h-10 object-cover rounded"
                                        onError={(e) => {
                                          e.currentTarget.src = '/placeholder.jpg'
                                        }}
                                      />
                                      <div>
                                        <div className="font-medium">{item.name}</div>
                                        <div className="text-sm text-gray-500">Quantity: {item.quantity}</div>
                                      </div>
                                    </div>
                                    <div className="font-medium">₹{item.price * item.quantity}</div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            Update Status
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Update Order Status</AlertDialogTitle>
                            <AlertDialogDescription>
                              {order.paymentStatus === "paid" && (
                                <div className="mt-2 p-2 bg-blue-50 rounded">
                                  <div className="flex items-center space-x-2 text-blue-800">
                                    <Coins className="h-4 w-4" />
                                    <span className="text-sm">
                                      Cancelling this order will automatically refund {order.totalAmount} coins to the customer.
                                    </span>
                                  </div>
                                </div>
                              )}
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <div className="py-4">
                            <Select
                              value={order.status}
                              onValueChange={(value: Order["status"]) => handleStatusUpdate(order.id, value)}
                            >
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="confirmed">Confirmed</SelectItem>
                                <SelectItem value="shipped">Shipped</SelectItem>
                                <SelectItem value="delivered">Delivered</SelectItem>
                                <SelectItem value="cancelled">Cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Close</AlertDialogCancel>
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

      {/* Bill View Dialog */}
      <Dialog open={isBillDialogOpen} onOpenChange={setIsBillDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedBillOrder && (
            <div>
              <div className="flex justify-between items-center mb-6 no-print print:hidden">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">Bill</DialogTitle>
                  <DialogDescription>Order Invoice</DialogDescription>
                </DialogHeader>

                {/* Print Button inside dialog */}
                <Button
                  onClick={() => {
                    if (selectedBillOrder) {
                      printThermalBill(selectedBillOrder);
                    }
                  }}
                  className="flex items-center gap-2 bg-green-600 text-white hover:bg-green-700"
                >
                  <Printer className="h-4 w-4" /> Print Bill
                </Button>
              </div>


              {/* Bill Content */}
              <div id="bill-content" className="space-y-6">
                {/* Header */}
                <div className="border-b pb-4">
                  <h1 className="text-2xl font-bold">FreshBasket</h1>
                  <p className="text-sm text-gray-600">Your Trusted Online Grocery Store</p>
                </div>

                {/* Order Details */}
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-2">Billing Details</h3>
                    <p className="text-sm">{selectedBillOrder.customerName}</p>
                    <p className="text-sm text-gray-600">{selectedBillOrder.customerEmail}</p>
                    <p className="text-sm text-gray-600">{selectedBillOrder.customerPhone}</p>
                    <p className="text-sm text-gray-600 mt-2">{selectedBillOrder.address}</p>
                  </div>
                  <div className="text-right">
                    <h3 className="font-semibold mb-2">Order Information</h3>
                    <p className="text-sm"><strong>Order ID:</strong> #{selectedBillOrder.id}</p>
                    <p className="text-sm"><strong>Order Date:</strong> {selectedBillOrder.orderDate}</p>
                    {selectedBillOrder.confirmedAt && (
                      <p className="text-sm"><strong>Confirmed:</strong> {new Date(selectedBillOrder.confirmedAt).toLocaleDateString()}</p>
                    )}
                  </div>
                </div>

                {/* Items Table */}
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-3">Order Items</h3>
                  <div className="space-y-3">
                    {selectedBillOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between py-2 border-b">
                        <div className="flex items-center space-x-3">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 object-cover rounded no-print"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder.jpg'
                            }}
                          />
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">₹{item.price * item.quantity}</p>
                          <p className="text-sm text-gray-600">₹{item.price} each</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total */}
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total Amount:</span>
                    <span>₹{selectedBillOrder.totalAmount}</span>
                  </div>
                </div>

                {/* Payment Info */}
                <div className="border-t pt-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p><strong>Payment Method:</strong> {selectedBillOrder.paymentMethod}</p>
                      <p><strong>Payment Status:</strong> {selectedBillOrder.paymentStatus}</p>
                    </div>
                    <div>
                      {selectedBillOrder.refundCoins && (
                        <p className="text-yellow-600">
                          <strong>Refund Issued:</strong> {selectedBillOrder.refundCoins} coins
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="border-t pt-4 text-center text-sm text-gray-600">
                  <p>Thank you for shopping with FreshBasket!</p>
                  <p className="mt-2">For any queries, contact Admin</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default OrderManagement
