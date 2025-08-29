"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import PerformanceOptimizer, { LazyImage, usePerformanceMonitoring } from "@/components/performance/PerformanceOptimizer"
import { ResponsiveContainer, ResponsiveGrid, ResponsiveText, useResponsive, TouchFriendly } from "@/components/performance/ResponsiveUtils"
import { 
  ShoppingCart, 
  Search, 
  Star, 
  Clock, 
  Leaf, 
  Flame,
  Plus,
  Minus,
  X
} from "lucide-react"

interface MenuItem {
  id: string
  name: string
  description?: string
  price: number
  image?: string
  status: string
  isVeg: boolean
  isSpicy: boolean
  category: {
    id: string
    name: string
  }
}

interface CartItem extends MenuItem {
  quantity: number
  notes?: string
}

interface RestaurantInfo {
  name: string
  description?: string
  logo?: string
  address: string
  phone?: string
  openingTime?: string
  closingTime?: string
}

export default function MenuPage() {
  const params = useParams()
  const qrCode = params.qrCode as string
  const [restaurantInfo, setRestaurantInfo] = useState<RestaurantInfo | null>(null)
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [customerInfo, setCustomerInfo] = useState({ name: "", phone: "" })
  const [orderNotes, setOrderNotes] = useState("")
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false)
  const { toast } = useToast()
  const metrics = usePerformanceMonitoring()
  const { isMobile, isTablet } = useResponsive()

  useEffect(() => {
    fetchMenuData()
  }, [qrCode])

  const fetchMenuData = async () => {
    try {
      setIsLoading(true)
      
      // Mock restaurant info
      setRestaurantInfo({
        name: "Spice Garden",
        description: "Authentic Bangladeshi Cuisine",
        address: "House 12, Road 8, Dhanmondi, Dhaka",
        phone: "+880 1234-567890",
        openingTime: "11:00",
        closingTime: "23:00"
      })

      // Mock menu items
      const mockMenuItems: MenuItem[] = [
        {
          id: "1",
          name: "Biryani",
          description: "Fragrant basmati rice with tender meat and aromatic spices",
          price: 320,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: false,
          isSpicy: true,
          category: { id: "1", name: "Main Course" }
        },
        {
          id: "2",
          name: "Chicken Tikka",
          description: "Grilled chicken marinated in yogurt and spices",
          price: 280,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: false,
          isSpicy: true,
          category: { id: "1", name: "Main Course" }
        },
        {
          id: "3",
          name: "Dal Makhani",
          description: "Creamy lentils cooked with butter and spices",
          price: 180,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: true,
          isSpicy: false,
          category: { id: "1", name: "Main Course" }
        },
        {
          id: "4",
          name: "Paneer Butter Masala",
          description: "Cottage cheese in rich tomato and butter gravy",
          price: 220,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: true,
          isSpicy: false,
          category: { id: "1", name: "Main Course" }
        },
        {
          id: "5",
          name: "Samosa",
          description: "Crispy pastry filled with spiced potatoes and peas",
          price: 60,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: true,
          isSpicy: true,
          category: { id: "2", name: "Appetizers" }
        },
        {
          id: "6",
          name: "Chicken Soup",
          description: "Warm and comforting chicken soup with vegetables",
          price: 120,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: false,
          isSpicy: false,
          category: { id: "2", name: "Appetizers" }
        },
        {
          id: "7",
          name: "Gulab Jamun",
          description: "Sweet milk balls in sugar syrup",
          price: 80,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: true,
          isSpicy: false,
          category: { id: "3", name: "Desserts" }
        },
        {
          id: "8",
          name: "Mango Lassi",
          description: "Refreshing yogurt drink with mango",
          price: 100,
          image: "/placeholder-food.jpg",
          status: "AVAILABLE",
          isVeg: true,
          isSpicy: false,
          category: { id: "4", name: "Beverages" }
        }
      ]

      setMenuItems(mockMenuItems)
      
      // Extract unique categories
      const uniqueCategories = Array.from(new Set(mockMenuItems.map(item => item.category.name)))
      setCategories(uniqueCategories)
      
    } catch (error) {
      console.error('Error fetching menu data:', error)
      toast({
        title: "Error",
        description: "Failed to load menu. Please try again.",
        variant: "destructive"
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filteredMenuItems = menuItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === "all" || item.category.name === selectedCategory
    return matchesSearch && matchesCategory && item.status === "AVAILABLE"
  })

  const addToCart = (item: MenuItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id)
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      } else {
        return [...prevCart, { ...item, quantity: 1 }]
      }
    })
    
    toast({
      title: "Added to cart",
      description: `${item.name} added to your cart`
    })
  }

  const removeFromCart = (itemId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== itemId))
  }

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity < 1) {
      removeFromCart(itemId)
      return
    }
    
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      )
    )
  }

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      toast({
        title: "Cart is empty",
        description: "Please add items to your cart before placing an order",
        variant: "destructive"
      })
      return
    }

    if (!customerInfo.name || !customerInfo.phone) {
      toast({
        title: "Missing information",
        description: "Please provide your name and phone number",
        variant: "destructive"
      })
      return
    }

    try {
      const orderData = {
        qrCode,
        customerName: customerInfo.name,
        customerPhone: customerInfo.phone,
        items: cart.map(item => ({
          menuItemId: item.id,
          quantity: item.quantity,
          notes: item.notes,
          price: item.price
        })),
        notes: orderNotes,
        total: getTotalPrice()
      }

      console.log('Placing order:', orderData)

      await new Promise(resolve => setTimeout(resolve, 1000))

      toast({
        title: "Order placed successfully!",
        description: "Your order has been sent to the kitchen. Please wait for confirmation."
      })

      setCart([])
      setIsOrderDialogOpen(false)
      setCustomerInfo({ name: "", phone: "" })
      setOrderNotes("")

    } catch (error) {
      console.error('Error placing order:', error)
      toast({
        title: "Error",
        description: "Failed to place order. Please try again.",
        variant: "destructive"
      })
    }
  }

  if (isLoading) {
    return (
      <PerformanceOptimizer>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <ResponsiveText variant="lg" className="text-gray-600">
              Loading menu...
            </ResponsiveText>
          </div>
        </div>
      </PerformanceOptimizer>
    )
  }

  return (
    <PerformanceOptimizer>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <ResponsiveContainer>
            <div className="flex items-center justify-between py-4">
              <div>
                <ResponsiveText variant="xl" className="font-bold text-gray-900">
                  {restaurantInfo?.name}
                </ResponsiveText>
                <ResponsiveText variant="sm" className="text-gray-600">
                  {restaurantInfo?.address}
                </ResponsiveText>
              </div>
              <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
                <DialogTrigger asChild>
                  <TouchFriendly>
                    <Button className="relative">
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Cart
                      {cart.length > 0 && (
                        <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs">
                          {cart.reduce((total, item) => total + item.quantity, 0)}
                        </Badge>
                      )}
                    </Button>
                  </TouchFriendly>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Your Order</DialogTitle>
                    <DialogDescription>
                      Review your order and provide your details
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="max-h-60 overflow-y-auto space-y-2">
                      {cart.map(item => (
                        <div key={item.id} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex-1">
                            <p className="font-medium">{item.name}</p>
                            <p className="text-sm text-gray-600">৳{item.price} × {item.quantity}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <TouchFriendly onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                              <Button variant="outline" size="sm">
                                <Minus className="h-3 w-3" />
                              </Button>
                            </TouchFriendly>
                            <span className="w-8 text-center">{item.quantity}</span>
                            <TouchFriendly onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                              <Button variant="outline" size="sm">
                                <Plus className="h-3 w-3" />
                              </Button>
                            </TouchFriendly>
                            <TouchFriendly onClick={() => removeFromCart(item.id)}>
                              <Button variant="ghost" size="sm">
                                <X className="h-3 w-3" />
                              </Button>
                            </TouchFriendly>
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="border-t pt-4">
                      <div className="flex justify-between items-center mb-4">
                        <span className="font-medium">Total:</span>
                        <ResponsiveText variant="xl" className="font-bold">
                          ৳{getTotalPrice()}
                        </ResponsiveText>
                      </div>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="text-sm font-medium">Your Name</label>
                          <Input
                            value={customerInfo.name}
                            onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                            placeholder="Enter your name"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Phone Number</label>
                          <Input
                            value={customerInfo.phone}
                            onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                            placeholder="Enter your phone number"
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium">Order Notes (Optional)</label>
                          <Textarea
                            value={orderNotes}
                            onChange={(e) => setOrderNotes(e.target.value)}
                            placeholder="Any special requests..."
                          />
                        </div>
                      </div>
                    </div>
                    
                    <TouchFriendly onClick={handlePlaceOrder}>
                      <Button className="w-full">
                        Place Order
                      </Button>
                    </TouchFriendly>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </ResponsiveContainer>
        </header>

        {/* Main Content */}
        <main>
          <ResponsiveContainer>
            <div className="py-6">
              {/* Search Bar */}
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search menu items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Category Tabs */}
              <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="mb-6">
                <TabsList className={`grid w-full grid-cols-${Math.min(categories.length + 1, isMobile ? 3 : isTablet ? 5 : 8)}`}>
                  <TabsTrigger value="all">All</TabsTrigger>
                  {categories.map(category => (
                    <TabsTrigger key={category} value={category}>
                      {category}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>

              {/* Menu Items Grid */}
              <ResponsiveGrid 
                cols={{ default: 1, sm: 2, lg: 2, xl: 3 }}
                gap={6}
              >
                {filteredMenuItems.map(item => (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative">
                      <div className="h-48 bg-gray-200 flex items-center justify-center">
                        <ResponsiveText variant="sm" className="text-gray-500">
                          Food Image
                        </ResponsiveText>
                      </div>
                      <div className="absolute top-2 right-2 flex space-x-1">
                        {item.isVeg && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            <Leaf className="h-3 w-3 mr-1" />
                            Veg
                          </Badge>
                        )}
                        {item.isSpicy && (
                          <Badge variant="secondary" className="bg-red-100 text-red-800">
                            <Flame className="h-3 w-3 mr-1" />
                            Spicy
                          </Badge>
                        )}
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <ResponsiveText variant="lg" className="font-semibold">
                          {item.name}
                        </ResponsiveText>
                        <ResponsiveText variant="lg" className="font-bold text-orange-600">
                          ৳{item.price}
                        </ResponsiveText>
                      </div>
                      <ResponsiveText variant="sm" className="text-gray-600 mb-4">
                        {item.description}
                      </ResponsiveText>
                      <div className="flex justify-between items-center">
                        <Badge variant="outline">{item.category.name}</Badge>
                        <TouchFriendly onClick={() => addToCart(item)}>
                          <Button>
                            <Plus className="h-4 w-4 mr-2" />
                            Add
                          </Button>
                        </TouchFriendly>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </ResponsiveGrid>

              {filteredMenuItems.length === 0 && (
                <div className="text-center py-12">
                  <ResponsiveText variant="lg" className="text-gray-500">
                    No menu items found matching your criteria.
                  </ResponsiveText>
                </div>
              )}
            </div>
          </ResponsiveContainer>
        </main>

        {/* Footer */}
        <footer className="bg-white border-t mt-12">
          <ResponsiveContainer>
            <div className="py-6">
              <div className="text-center">
                <ResponsiveText variant="sm" className="text-gray-600">
                  © 2024 {restaurantInfo?.name}. All rights reserved.
                </ResponsiveText>
                <ResponsiveText variant="xs" className="text-gray-500 mt-1">
                  {restaurantInfo?.openingTime} - {restaurantInfo?.closingTime} | 
                  {restaurantInfo?.phone && ` ${restaurantInfo.phone}`}
                </ResponsiveText>
              </div>
            </div>
          </ResponsiveContainer>
        </footer>
      </div>
    </PerformanceOptimizer>
  )
}