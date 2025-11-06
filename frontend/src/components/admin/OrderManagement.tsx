// @ts-nocheck
import React, { useEffect, useState } from "react";

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Search, Eye, Package, Truck, CheckCircle, Clock, XCircle, Coins, Receipt, Printer } from "lucide-react"
import axiosInstance from "@/Service/axiosInstance"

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

  const [statusFilter, setStatusFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedBillOrder, setSelectedBillOrder] = useState<Order | null>(null)
  const [isBillDialogOpen, setIsBillDialogOpen] = useState(false)
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

const fetchOrders = async () => {
  try {
    setLoading(true);

    const response = await axiosInstance.get("/api/orders");

    console.log("✅ Raw response:", response);

    if (Array.isArray(response.data)) {
      console.log(`📋 Total orders fetched: ${response.data.length}`);
      response.data.forEach((order, index) => {
        console.log(
          `#${index + 1} → OrderID: ${order.orderId}, Status: ${order.orderStatus}, Customer: ${order.customerName}`
        );
      });

      // ✅ Normalize backend → frontend keys
      const mappedOrders = response.data.map((o: any) => ({
        id: o.id,
        orderId: o.orderId ?? `#${o.id}`,
        customerName: o.customerName,
        customerEmail: o.customerEmail,
        customerPhone: o.customerPhone,
        items: o.items || [],
        totalAmount: o.totalAmount ?? 0,
        status: (o.orderStatus?.toLowerCase() || "pending") as Order["status"],
        paymentMethod: o.paymentMethod ?? "N/A",
        paymentStatus: (o.paymentStatus?.toLowerCase() || "pending") as Order["paymentStatus"],
        address: o.address ?? "N/A",
        orderDate: o.orderDate ?? "N/A",
        deliveryDate: o.deliveryDate ?? "",
        refundCoins: o.refundCoins ?? 0,
        refundedBy: o.refundedBy ?? "",
      }));

      setOrders(mappedOrders);
    } else {
      console.warn("⚠️ Expected array but received:", typeof response.data);
    }
  } catch (error: any) {
    console.error("❌ Failed to fetch orders:", error);
    if (error.response) {
      console.error("🔴 Server responded with:", error.response.data);
    } else {
      console.error("⚠️ No response received. Check your backend connection.");
    }
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  fetchOrders();
}, []);


 const handleStatusUpdate = async (orderId, newStatus) => {
  try {
    console.log(`🟢 Updating Order #${orderId} → ${newStatus}`);
    const response = await axiosInstance.put(`/api/orders/${orderId}/status`, null, {
      params: { status: newStatus },
    });
    console.log("✅ Response:", response.data);

    // 🔁 Re-fetch full order list so UI stays consistent
    await fetchOrders();

  } catch (error) {
    console.error("❌ Error updating order:", error);
  }
};



  // const getViewUrl = (image: string) => {
  //   if (!image) return "/placeholder.jpg";

  //   // already a full URL or base64
  //   if (image.startsWith("http") || image.startsWith("data:")) {
  //     return image;
  //   }

  //   // clean the path
  //   const fileName = image.replace(/^\/?uploads\//, "").trim();

  //   // backend base URL (fallback to localhost)
  //   const baseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8181/backend";

  //   return `${baseUrl}/file/download/${fileName}`;
  // };

  



  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.customerEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toString().includes(searchTerm)
    const matchesStatus = statusFilter === "all" || order.status === statusFilter
    return matchesSearch && matchesStatus
  })



  const printThermalBill = () => {
    const billContent = document.getElementById("bill-content");
    if (!billContent) {
      console.error("❌ Bill content not found!");
      return;
    }

    const printWindow = window.open("", "_blank", "width=400,height=600");
    if (!printWindow) return;

    // ✅ Add inline thermal CSS and actual React bill HTML
    printWindow.document.write(`
    <html>
      <head>
        <title>Print Bill</title>
        <style>
          @page {
            size: 80mm auto;
            margin: 0;
          }
          body {
            width: 80mm;
            margin: 0;
            padding: 6px;
            font-family: 'Courier New', monospace;
            font-size: 11px;
            color: #000;
          }
          * {
            box-sizing: border-box;
          }
          h1, h2, h3, p {
            margin: 2px 0;
          }
          .border-t { border-top: 1px dashed #000; }
          img { max-width: 60px; border-radius: 4px; }
        </style>
      </head>
      <body>
        ${billContent.innerHTML}
      </body>
    </html>
  `);

    printWindow.document.close();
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
    // await printThermalBill(order);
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
                {/* <TableHead>Items</TableHead> */}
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
                  <TableCell className="font-medium">{order.orderId}</TableCell>

                  <TableCell>
                    <div>
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-sm text-gray-500">{order.customerEmail}</div>
                    </div>
                  </TableCell>
                  {/* <TableCell>
                    <div className="space-y-1">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center space-x-2">
                          <img
                            src={(item.image)}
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
                  </TableCell> */}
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
                            <DialogTitle>Order Details - #{order.orderId}</DialogTitle>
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
                                      {/* <img
                                        src={(item.image)}
                                        alt={item.name}
                                        className="w-10 h-10 object-cover rounded"
                                        onError={(e) => {
                                          e.currentTarget.src = '/placeholder.jpg'
                                        }}
                                      /> */}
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
                      onValueChange={(v) => handleStatusUpdate(order.id, v as Order["status"])}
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
                    <p className="text-sm"><strong>Order ID:</strong> #{selectedBillOrder.orderId}</p>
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
                          {/* <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 object-cover rounded no-print"
                            onError={(e) => {
                              e.currentTarget.src = '/placeholder.jpg'
                            }}
                          /> */}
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
