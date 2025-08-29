"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  Building2, 
  Users, 
  ChefHat, 
  ShoppingCart, 
  TrendingUp, 
  Plus,
  Settings,
  LogOut
} from "lucide-react"

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  // Mock data for demonstration
  const stats = [
    {
      title: "Total Branches",
      value: "3",
      icon: Building2,
      change: "+12%",
      changeType: "positive" as const
    },
    {
      title: "Total Staff",
      value: "24",
      icon: Users,
      change: "+8%",
      changeType: "positive" as const
    },
    {
      title: "Today's Orders",
      value: "156",
      icon: ShoppingCart,
      change: "+23%",
      changeType: "positive" as const
    },
    {
      title: "Revenue",
      value: "৳45,230",
      icon: TrendingUp,
      change: "+15%",
      changeType: "positive" as const
    }
  ]

  const recentOrders = [
    { id: "ORD-001", branch: "Dhanmondi", amount: "৳1,250", status: "Completed", time: "2 min ago" },
    { id: "ORD-002", branch: "Gulshan", amount: "৳2,100", status: "Preparing", time: "5 min ago" },
    { id: "ORD-003", branch: "Banani", amount: "৳890", status: "Pending", time: "8 min ago" },
    { id: "ORD-004", branch: "Dhanmondi", amount: "৳1,750", status: "Completed", time: "12 min ago" }
  ]

  const branches = [
    { name: "Dhanmondi Branch", address: "House 12, Road 8, Dhanmondi", staff: 8, status: "Active" },
    { name: "Gulshan Branch", address: "Plot 15, Block C, Gulshan", staff: 10, status: "Active" },
    { name: "Banani Branch", address: "Road 11, Banani", staff: 6, status: "Active" }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-orange-600">QR Menu</h1>
              <span className="ml-4 text-sm text-gray-500">Restaurant Owner Dashboard</span>
            </div>
            <div className="flex items-center space-x-4">
              <Avatar>
                <AvatarImage src="/placeholder-avatar.jpg" />
                <AvatarFallback>RO</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium">Restaurant Owner</p>
                <p className="text-xs text-gray-500">owner@restaurant.com</p>
              </div>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="branches">Branches</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="staff">Staff</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat) => (
                <Card key={stat.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-gray-600">
                      {stat.title}
                    </CardTitle>
                    <stat.icon className="h-4 w-4 text-gray-400" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-green-600 mt-1">
                      {stat.change} from last month
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>Latest orders across all branches</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentOrders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{order.id}</p>
                          <p className="text-sm text-gray-500">{order.branch}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{order.amount}</p>
                          <div className="flex items-center justify-end space-x-2">
                            <Badge variant={order.status === "Completed" ? "default" : "secondary"}>
                              {order.status}
                            </Badge>
                            <span className="text-xs text-gray-500">{order.time}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Branches Overview</CardTitle>
                  <CardDescription>Your restaurant branches</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {branches.map((branch) => (
                      <div key={branch.name} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{branch.name}</p>
                          <p className="text-sm text-gray-500">{branch.address}</p>
                        </div>
                        <div className="text-right">
                          <Badge variant="outline">{branch.staff} staff</Badge>
                          <Badge variant="default" className="ml-2">{branch.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Branches Tab */}
          <TabsContent value="branches" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Branch Management</h2>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add New Branch
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {branches.map((branch) => (
                <Card key={branch.name}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      {branch.name}
                      <Badge variant="outline">{branch.status}</Badge>
                    </CardTitle>
                    <CardDescription>{branch.address}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Staff Members</span>
                      <span className="font-medium">{branch.staff}</span>
                    </div>
                    <div className="mt-4 flex space-x-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Menu Tab */}
          <TabsContent value="menu" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Menu Management</h2>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Menu Item
              </Button>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Menu Categories</CardTitle>
                <CardDescription>Manage your restaurant menu categories</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {["Appetizers", "Main Course", "Desserts", "Beverages"].map((category) => (
                    <Card key={category} className="cursor-pointer hover:shadow-md transition-shadow">
                      <CardContent className="p-4 text-center">
                        <ChefHat className="h-8 w-8 mx-auto mb-2 text-orange-600" />
                        <p className="font-medium">{category}</p>
                        <p className="text-sm text-gray-500">12 items</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <h2 className="text-2xl font-bold">Order Management</h2>
            
            <Card>
              <CardHeader>
                <CardTitle>All Orders</CardTitle>
                <CardDescription>View and manage orders from all branches</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{order.id}</p>
                        <p className="text-sm text-gray-500">{order.branch} • {order.time}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{order.amount}</p>
                        <Badge variant={order.status === "Completed" ? "default" : "secondary"}>
                          {order.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Staff Tab */}
          <TabsContent value="staff" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Staff Management</h2>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Staff Member
              </Button>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Staff Members</CardTitle>
                <CardDescription>Manage staff across all branches</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Ahmed Khan", role: "Branch Manager", branch: "Dhanmondi", status: "Active" },
                    { name: "Fatema Akter", role: "Chef", branch: "Gulshan", status: "Active" },
                    { name: "Rahim Islam", role: "Waiter", branch: "Banani", status: "Active" },
                    { name: "Sara Ahmed", role: "Staff", branch: "Dhanmondi", status: "Active" }
                  ].map((staff) => (
                    <div key={staff.name} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Avatar>
                          <AvatarFallback>{staff.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{staff.name}</p>
                          <p className="text-sm text-gray-500">{staff.role} • {staff.branch}</p>
                        </div>
                      </div>
                      <Badge variant="outline">{staff.status}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}