import React, { useState } from 'react'
import { AuthProvider, useAuth } from './components/AuthContext'
import { ThemeProvider, useTheme } from './components/ThemeContext'
import { Homepage } from './components/Homepage'
import { CategoryView } from './components/CategoryView'
import { VideoFeed } from './components/VideoFeed'
import { SellerProfile } from './components/SellerProfile'
import { Login } from './components/Login'
import { SignUp } from './components/SignUp'
import { Cart } from './components/Cart'
import { Messaging } from './components/Messaging'
import { ProductDetail } from './components/ProductDetail'
import { AdminDashboard } from './components/AdminDashboard'
import { AdminLogin } from './components/AdminLogin'
import { Button } from './components/ui/button'
import { ShoppingCart, MessageCircle, User, LogOut, Moon, Sun, Settings, Shield } from 'lucide-react'
import { Toaster } from './components/ui/sonner'

type View = 
  | { type: 'home' }
  | { type: 'category'; category: string }
  | { type: 'videos'; category: string }
  | { type: 'seller'; sellerId: string }
  | { type: 'cart' }
  | { type: 'messaging'; userId?: string }
  | { type: 'admin' }
  | { type: 'admin-login' }

type ProductModal = {
  productId: string
  sellerId: string
} | null

function AppContent() {
  const { user, loading, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [view, setView] = useState<View>({ type: 'home' })
  const [authView, setAuthView] = useState<'login' | 'signup'>('login')
  const [productModal, setProductModal] = useState<ProductModal>(null)
  const [isAdminMode, setIsAdminMode] = useState(false)

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Show auth screens if not logged in
  if (!user) {
    if (view.type === 'admin-login') {
      return (
        <AdminLogin 
          onSuccess={() => {
            setIsAdminMode(true)
            setView({ type: 'admin' })
          }}
          onBack={() => setView({ type: 'home' })}
        />
      )
    }
    
    if (authView === 'login') {
      return (
        <div>
          <Login onSignUpClick={() => setAuthView('signup')} />
          <div className="fixed bottom-4 right-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setView({ type: 'admin-login' })}
              className="bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
            >
              <Shield className="w-4 h-4 mr-2" />
              Admin Login
            </Button>
          </div>
        </div>
      )
    } else {
      return (
        <div>
          <SignUp onLoginClick={() => setAuthView('login')} />
          <div className="fixed bottom-4 right-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setView({ type: 'admin-login' })}
              className="bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100"
            >
              <Shield className="w-4 h-4 mr-2" />
              Admin Login
            </Button>
          </div>
        </div>
      )
    }
  }

  // Navigation bar (shown on most views)
  const showNav = view.type !== 'videos' && view.type !== 'messaging' && view.type !== 'admin'

  return (
    <div className="min-h-screen bg-background">
      {showNav && (
        <div className={`sticky top-0 z-20 shadow-sm transition-colors duration-300 ${
          theme === 'dark' 
            ? 'bg-gray-900 border-b border-gray-700' 
            : 'bg-white border-b border-gray-200'
        }`}>
          <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
            <button
              onClick={() => setView({ type: 'home' })}
              className="text-2xl bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
            >
              AdeyLink
            </button>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                className={`hover:bg-opacity-80 transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView({ type: 'cart' })}
                className={`hover:bg-opacity-80 transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView({ type: 'messaging' })}
                className={`hover:bg-opacity-80 transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <MessageCircle className="w-5 h-5" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setView({ type: 'seller', sellerId: user.id })}
                className={`hover:bg-opacity-80 transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <User className="w-5 h-5" />
              </Button>
              
              {(user?.email === 'admin@adeylink.com' || user?.email === 'admin@hercommerce.com' || user?.email === 'delivery@adeylink.com') && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setIsAdminMode(true)
                    setView({ type: 'admin' })
                  }}
                  title="Admin Dashboard"
                  className={`hover:bg-opacity-80 transition-colors ${
                    theme === 'dark' 
                      ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                      : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="icon"
                onClick={signOut}
                title="Sign out"
                className={`hover:bg-opacity-80 transition-colors ${
                  theme === 'dark' 
                    ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main content area */}
      {view.type === 'home' && (
        <Homepage
          onCategoryClick={(category) => setView({ type: 'category', category })}
        />
      )}

      {view.type === 'category' && (
        <CategoryView
          category={view.category}
          onBack={() => setView({ type: 'home' })}
          onSellerClick={(sellerId) => setView({ type: 'seller', sellerId })}
          onViewVideos={(category) => setView({ type: 'videos', category })}
        />
      )}

      {view.type === 'videos' && (
        <VideoFeed
          category={view.category}
          onBack={() => setView({ type: 'category', category: view.category })}
          onSellerClick={(sellerId) => setView({ type: 'seller', sellerId })}
        />
      )}

      {view.type === 'seller' && (
        <SellerProfile
          sellerId={view.sellerId}
          onBack={() => setView({ type: 'home' })}
          onMessageClick={(sellerId) => setView({ type: 'messaging', userId: sellerId })}
          onProductClick={(productId) => {
            // Find the product's sellerId
            setProductModal({ productId, sellerId: view.sellerId })
          }}
        />
      )}

      {view.type === 'cart' && (
        <Cart onBack={() => setView({ type: 'home' })} />
      )}

      {view.type === 'messaging' && (
        <Messaging
          onBack={() => setView({ type: 'home' })}
          initialUserId={view.userId}
        />
      )}

      {view.type === 'admin' && (
        <AdminDashboard
          onBack={() => {
            setIsAdminMode(false)
            setView({ type: 'home' })
          }}
        />
      )}

      {/* Product Detail Modal */}
      {productModal && (
        <ProductDetail
          productId={productModal.productId}
          sellerId={productModal.sellerId}
          onClose={() => setProductModal(null)}
          onSellerClick={(sellerId) => {
            setProductModal(null)
            setView({ type: 'seller', sellerId })
          }}
        />
      )}

      <Toaster />
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}
