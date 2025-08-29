"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { 
  Clock, 
  ChefHat, 
  CheckCircle, 
  Truck, 
  XCircle,
  Users,
  Phone,
  MapPin,
  Eye,
  Edit
} from "lucide-react"
import { io, Socket } from 'socket.io-client'

interface OrderItem {
  id: string
  quantity: number
  price: number
  notes?: string
  item: {
    id: string
    name: string
    description?: string
    price: number
  }
  chef?: {
    id: string
    name: string
  }
}

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentStatus: string
  subtotal: number
  tax: number
  discount: number
  total: number
  notes?: string
  customerName?: string
  customerPhone?: string
  createdAt: string
  updatedAt: string
  branch: {
    id: string
    name: string
    address: string
  }
  table?: {
    id: string
    number: number
    capacity: number
  }
  waiter?: {
    id: string
    name: string
    email: string
  }
  items: OrderItem[]
}

interface OrderManagementProps {
  userRole: string
  branches: Array<{ id: string; name: string }>
  currentBranchId?: string
}

export default function OrderManagement({ userRole, branches, currentBranchId }: OrderManagementProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedBranch, setSelectedBranch] = useState(currentBranchId || branches[0]?.id || "")
  const [statusFilter, setStatusFilter] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [socket, setSocket] = useState<Socket | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    if (branches.length > 0 && !selectedBranch) {
      setSelectedBranch(branches[0].id)
    }
  }, [branches, selectedBranch])

  useEffect(() => {
    if (selectedBranch) {
      fetchOrders()
      setupSocket()
    }

    return () => {
      if (socket) {
        socket.disconnect()
      }
    }
  }, [selectedBranch, statusFilter])

  const setupSocket = () => {
    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3000')
    setSocket(newSocket)

    // Join branch room
    newSocket.emit('join-branch', selectedBranch)
    
    // Join role-specific room
    newSocket.emit('join-role', userRole, selectedBranch)

    // Listen for real-time updates
    newSocket.on('order-created', (data) => {
      if (data.branchId === selectedBranch) {
        fetchOrders()
        toast({
          title: "New Order",
          description: `Order #${data.orderNumber} received from ${data.customerName}`
        })
      }
    })

    newSocket.on('order-updated', (data) => {
      if (data.branchId === selectedBranch) {
        fetchOrders()
        toast({
          title: "Order Updated",
          description: `Order #${data.orderNumber} status: ${data.status}`
        })
      }
    })

    newSocket.on('order-item-updated', (data) => {
      if (data.branchId === selectedBranch) {
        fetchOrders()
      }
    })

    // Role-specific notifications
    if (userRole === 'CHEF') {
      newSocket.on('new-kitchen-order', (data) => {
        if (data.branchId === selectedBranch) {
          toast({
            title: "New Cooking Order",
            description: `Order #${data.orderNumber} needs preparation`
          })
        }
      })
    }

    if (userRole === 'WAITER') {
      newSocket.on('order-ready', (data) => {
        if (data.branchId === selectedBranch) {
          toast({
            title: "Order Ready",
            description: `Order #${data.orderNumber} is ready for serving`
          })
        }
      })
    }
  }

  const fetchOrders = async () => {
    try {
      setIsLoading(true)
      let url = `/api/orders?branchId=${selectedBranch}`
      if (statusFilter !== "all") {
        url += `&status=${statusFilter}`
      }

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error('Failed to fetch orders')
      }
      const data = await response.json()
      setOrders(data)
    } catch (error) {
      console.error('Error fetching orders:', error)
      toast({
        title: "Error",
        description: "Failed to load orders",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId,
          status: newStatus
        })
      })

      if (!response.ok) {
        throw new Error('Failed to update order status')
      }

      // Real-time update will be handled by socket
      fetchOrders()
    } catch (error) {
      console.error('Error updating order status:', error)
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive"
      })
    }
  }

  const assignOrderToWaiter = async (orderId: string, waiterId: string) => {
    try {
      const response = await fetch('/api/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId,
          waiterId
        })
      })

      if (!response.ok) {
        throw new Error('Failed to assign waiter')
      }

      fetchOrders()
      toast({
        title: "Success",
        description: "Waiter assigned successfully"
      })
    } catch (error) {
      console.error('Error assigning waiter:', error)
      toast({
        title: "Error",
        description: "Failed to assign waiter",
        variant: "destructive"
      })
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Clock className="h-4 w-4" />
      case 'CONFIRMED':
        return <CheckCircle className="h-4 w-4" />
      case 'PREPARING':
        return <ChefHat className="h-4 w-4" />
      case 'READY':
        return <Truck className="h-4 w-4" />
      case 'SERVED':
        return <CheckCircle className="h-4 w-4" />
      case 'CANCELLED':
        return <XCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return "secondary"
      case 'CONFIRMED':
        return "default"
      case 'PREPARING':
        return "secondary"
      case 'READY':
        return "default"
      case 'SERVED':
        return "default"
      case 'CANCELLED':
        return "destructive"
      default:
        return "secondary"
    }
  }

  const filteredOrders = orders.filter(order => {
    if (statusFilter === "all") return true
    return order.status === statusFilter
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Order Management</h2>
          <p className="text-gray-600">Manage and track orders in real-time</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={selectedBranch} onValueChange={setSelectedBranch}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select branch" />
            </SelectTrigger>
            <SelectContent>
              {branches.map(branch => (
                <SelectItem key={branch.id} value={branch.id}>
                  {branch.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="PENDING">Pending</SelectItem>
              <SelectItem value="CONFIRMED">Confirmed</SelectItem>
              <SelectItem value="PREPARING">Preparing</SelectItem>
              <SelectItem value="READY">Ready</SelectItem>
              <SelectItem value="SERVED">Served</SelectItem>
              <SelectItem value="CANCELLED">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Orders Grid */}
      {isLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredOrders.map(order => (
            <Card key={order.id} className="relative">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{order.orderNumber}</CardTitle>
                    <CardDescription>
                      {new Date(order.createdAt).toLocaleTimeString()}
                    </CardDescription>
                  </div>
                  <Badge variant={getStatusColor(order.status)} className="flex items-center">
                    {getStatusIcon(order.status)}
                    <span className="ml-1">{order.status}</span>
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Customer Info */}
                <div className="flex items-center space-x-2 text-sm">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-xs">
                      {order.customerName?.charAt(0) || 'C'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{order.customerName || 'Walk-in Customer'}</p>
                    {order.customerPhone && (
                      <div className="flex items-center text-gray-500">
                        <Phone className="h-3 w-3 mr-1" />
                        {order.customerPhone}
                      </div>
                    )}
                  </div>
                </div>

                {/* Table Info */}
                {order.table && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-3 w-3 mr-1" />
                    Table {order.table.number} ({order.table.capacity} seats)
                  </div>
                )}

                {/* Order Items */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Order Items:</p>
                  <div className="space-y-1">
                    {order.items.slice(0, 3).map(item => (
                      <div key={item.id} className="flex justify-between text-sm">
                        <span>{item.quantity}x {item.item.name}</span>
                        <span>৳{item.price * item.quantity}</span>
                      </div>
                    ))}
                    {order.items.length > 3 && (
                      <p className="text-xs text-gray-500">
                        +{order.items.length - 3} more items
                      </p>
                    )}
                  </div>
                </div>

                {/* Total */}
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="font-medium">Total:</span>
                  <span className="text-lg font-bold text-orange-600">৳{order.total}</span>
                </div>

                {/* Actions */}
                <div className="flex space-x-2">
                  {userRole === 'WAITER' && order.status === 'PENDING' && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => updateOrderStatus(order.id, 'CONFIRMED')}
                    >
                      Confirm
                    </Button>
                  )}
                  
                  {userRole === 'CHEF' && order.status === 'CONFIRMED' && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => updateOrderStatus(order.id, 'PREPARING')}
                    >
                      Start Cooking
                    </Button>
                  )}
                  
                  {userRole === 'CHEF' && order.status === 'PREPARING' && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => updateOrderStatus(order.id, 'READY')}
                    >
                      Mark Ready
                    </Button>
                  )}
                  
                  {userRole === 'WAITER' && order.status === 'READY' && (
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => updateOrderStatus(order.id, 'SERVED')}
                    >
                      Mark Served
                    </Button>
                  )}
                  
                  <Button variant="outline" size="sm" className="flex-1">
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {filteredOrders.length === 0 && !isLoading && (
        <div className="text-center py-12">
          <p className="text-gray-500">No orders found matching your criteria.</p>
        </div>
      )}
    </div>
  )
}