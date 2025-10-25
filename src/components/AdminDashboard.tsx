import React, { useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'
import { Badge } from './ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Textarea } from './ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { 
  ArrowLeft, 
  Package, 
  Users, 
  TrendingUp, 
  MapPin, 
  Phone, 
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Truck,
  Eye,
  MessageSquare,
  Star,
  Filter,
  Search
} from 'lucide-react'
import { projectId, publicAnonKey } from '../utils/supabase/info'

interface AdminDashboardProps {
  onBack: () => void
}

interface Order {
  id: string
  buyerId: string
  sellerId: string
  products: Array<{
    productId: string
    sellerId: string
    quantity: number
  }>
  total: number
  paymentMethod: string
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'
  deliveryAddress: string
  deliveryPhone: string
  deliveryNotes?: string
  preferredDeliveryTime?: string
  estimatedDeliveryTime?: string
  createdAt: string
  updatedAt?: string
}

interface Seller {
  id: string
  name: string
  email: string
  businessInfo?: {
    businessName: string
    businessDescription: string
    businessCategory: string
    businessPhone: string
    businessAddress: string
  }
  isSeller: boolean
  followers: number
  createdAt: string
}

interface DeliveryPerson {
  id: string
  name: string
  phone: string
  location: string
  status: 'available' | 'busy' | 'offline'
  currentOrders: number
  completedDeliveries: number
  rating: number
}

export function AdminDashboard({ onBack }: AdminDashboardProps) {
  const [orders, setOrders] = useState<Order[]>([])
  const [sellers, setSellers] = useState<Seller[]>([])
  const [deliveryPersons, setDeliveryPersons] = useState<DeliveryPerson[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const { user, accessToken } = useAuth()

  // Mock data for demonstration
  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      setOrders([
        {
          id: 'order-001',
          buyerId: 'buyer-1',
          sellerId: 'seller-1',
          products: [{ productId: 'prod-1', sellerId: 'seller-1', quantity: 2 }],
          total: 59.92,
          paymentMethod: 'cod',
          status: 'pending',
          deliveryAddress: '123 Main St, Addis Ababa',
          deliveryPhone: '+251912345678',
          deliveryNotes: 'Please call before delivery',
          createdAt: new Date().toISOString()
        },
        {
          id: 'order-002',
          buyerId: 'buyer-2',
          sellerId: 'seller-2',
          products: [{ productId: 'prod-2', sellerId: 'seller-2', quantity: 1 }],
          total: 29.96,
          paymentMethod: 'cod',
          status: 'confirmed',
          deliveryAddress: '456 Bole Road, Addis Ababa',
          deliveryPhone: '+251987654321',
          createdAt: new Date(Date.now() - 3600000).toISOString()
        }
      ])

      setSellers([
        {
          id: 'seller-1',
          name: 'Esu',
          email: 'esu@example.com',
          businessInfo: {
            businessName: 'FoodCatering',
            businessDescription: 'We prepare food for various celebrations',
            businessCategory: 'food',
            businessPhone: '+25197899999',
            businessAddress: 'lafto'
          },
          isSeller: true,
          followers: 25,
          createdAt: new Date().toISOString()
        }
      ])

      setDeliveryPersons([
        {
          id: 'delivery-1',
          name: 'Ahmed Hassan',
          phone: '+251911234567',
          location: 'Addis Ababa',
          status: 'available',
          currentOrders: 2,
          completedDeliveries: 45,
          rating: 4.8
        },
        {
          id: 'delivery-2',
          name: 'Fatima Ali',
          phone: '+251922345678',
          location: 'Addis Ababa',
          status: 'busy',
          currentOrders: 5,
          completedDeliveries: 32,
          rating: 4.6
        }
      ])

      setLoading(false)
    }, 1000)
  }, [])

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    setOrders(prev => prev.map(order => 
      order.id === orderId 
        ? { ...order, status: newStatus, updatedAt: new Date().toISOString() }
        : order
    ))
  }

  const assignDeliveryPerson = async (orderId: string, deliveryPersonId: string) => {
    // In a real app, this would update the backend
    console.log(`Assigning order ${orderId} to delivery person ${deliveryPersonId}`)
  }

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'shipped': return 'bg-purple-100 text-purple-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        order.deliveryAddress.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const stats = {
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending').length,
    totalSellers: sellers.length,
    activeDeliveries: deliveryPersons.filter(d => d.status === 'busy').length
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome back, {user?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-purple-50 text-purple-700">
                Admin Access
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Package className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Orders</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <AlertCircle className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Pending Orders</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.pendingOrders}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Users className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Sellers</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalSellers}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Truck className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Active Deliveries</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.activeDeliveries}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="sellers">Sellers</TabsTrigger>
            <TabsTrigger value="delivery">Delivery</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Order Management</CardTitle>
                <CardDescription>
                  Manage and track all orders across the platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Filters */}
                <div className="flex gap-4 mb-6">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search orders..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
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

                {/* Orders List */}
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <Card key={order.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-lg">Order #{order.id}</h3>
                            <p className="text-sm text-gray-600">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <Badge className={getStatusColor(order.status)}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </Badge>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedOrder(order)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                          <div>
                            <p className="text-sm font-medium text-gray-600">Total Amount</p>
                            <p className="text-lg font-semibold">${order.total.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Payment Method</p>
                            <p className="text-lg font-semibold">{order.paymentMethod.toUpperCase()}</p>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-600">Delivery Address</p>
                            <p className="text-sm">{order.deliveryAddress}</p>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {order.status === 'pending' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => updateOrderStatus(order.id, 'confirmed')}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Confirm Order
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => updateOrderStatus(order.id, 'cancelled')}
                                className="text-red-600 border-red-600 hover:bg-red-50"
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Cancel Order
                              </Button>
                            </>
                          )}
                          {order.status === 'confirmed' && (
                            <Button
                              size="sm"
                              onClick={() => updateOrderStatus(order.id, 'shipped')}
                              className="bg-blue-600 hover:bg-blue-700"
                            >
                              <Truck className="w-4 h-4 mr-2" />
                              Mark as Shipped
                            </Button>
                          )}
                          {order.status === 'shipped' && (
                            <Button
                              size="sm"
                              onClick={() => updateOrderStatus(order.id, 'delivered')}
                              className="bg-purple-600 hover:bg-purple-700"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Mark as Delivered
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Sellers Tab */}
          <TabsContent value="sellers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Seller Management</CardTitle>
                <CardDescription>
                  Monitor and manage seller accounts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sellers.map((seller) => (
                    <Card key={seller.id}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">{seller.name}</h3>
                            <p className="text-sm text-gray-600">{seller.email}</p>
                            {seller.businessInfo && (
                              <div className="mt-2">
                                <p className="text-sm font-medium">{seller.businessInfo.businessName}</p>
                                <p className="text-sm text-gray-600">{seller.businessInfo.businessDescription}</p>
                                <p className="text-sm text-gray-600">{seller.businessInfo.businessPhone}</p>
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">Followers</p>
                            <p className="text-lg font-semibold">{seller.followers}</p>
                            <Badge variant="outline" className="mt-2">
                              Active Seller
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Delivery Tab */}
          <TabsContent value="delivery" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Delivery Management</CardTitle>
                <CardDescription>
                  Track and manage delivery personnel
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {deliveryPersons.map((person) => (
                    <Card key={person.id}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">{person.name}</h3>
                            <p className="text-sm text-gray-600">{person.phone}</p>
                            <p className="text-sm text-gray-600">{person.location}</p>
                          </div>
                          <div className="text-right">
                            <Badge 
                              className={
                                person.status === 'available' ? 'bg-green-100 text-green-800' :
                                person.status === 'busy' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-gray-100 text-gray-800'
                              }
                            >
                              {person.status.charAt(0).toUpperCase() + person.status.slice(1)}
                            </Badge>
                            <div className="mt-2 space-y-1">
                              <p className="text-sm text-gray-600">Current Orders: {person.currentOrders}</p>
                              <p className="text-sm text-gray-600">Completed: {person.completedDeliveries}</p>
                              <div className="flex items-center gap-1">
                                <Star className="w-4 h-4 text-yellow-500" />
                                <span className="text-sm">{person.rating}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Orders</span>
                      <span className="font-semibold">{stats.totalOrders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pending Orders</span>
                      <span className="font-semibold">{stats.pendingOrders}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Completed Orders</span>
                      <span className="font-semibold">{orders.filter(o => o.status === 'delivered').length}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Seller Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Total Sellers</span>
                      <span className="font-semibold">{stats.totalSellers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Sellers</span>
                      <span className="font-semibold">{sellers.filter(s => s.isSeller).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Followers</span>
                      <span className="font-semibold">{sellers.reduce((sum, s) => sum + s.followers, 0)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}