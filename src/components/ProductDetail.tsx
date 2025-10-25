import React, { useEffect, useState } from "react";
import { X, ShoppingCart, ArrowLeft, Heart, Share2, Star, Truck, Shield, RotateCcw, MessageCircle, Plus, Minus } from "lucide-react";
import { projectId, publicAnonKey } from "../utils/supabase/info";
import { useAuth } from "./AuthContext";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

interface Product {
  id: string;
  sellerId: string;
  title: string;
  description: string;
  price: number;
  category: string;
  images: string[];
  videos: string[];
  available: boolean;
  createdAt: string;
  rating?: number;
  reviewCount?: number;
}

interface Seller {
  id: string;
  name: string;
  avatar: string;
}

interface ProductDetailProps {
  productId: string;
  sellerId: string;
  onClose: () => void;
  onSellerClick: (sellerId: string) => void;
}

export function ProductDetail({
  productId,
  sellerId,
  onClose,
  onSellerClick,
}: ProductDetailProps) {
  const [product, setProduct] = useState<Product | null>(null);
  const [seller, setSeller] = useState<Seller | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const { user, accessToken } = useAuth();

  useEffect(() => {
    fetchProductAndSeller();
  }, [productId, sellerId]);

  const fetchProductAndSeller = async () => {
    try {
      // Fetch product
      const productsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-75c53d23/seller/${sellerId}/products`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (productsResponse.ok) {
        const products = await productsResponse.json();
        const foundProduct = products.find((p: Product) => p.id === productId);
        setProduct(foundProduct || null);
      }

      // Fetch seller
      const sellerResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-75c53d23/user/${sellerId}`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      if (sellerResponse.ok) {
        const sellerData = await sellerResponse.json();
        setSeller(sellerData);
      }
    } catch (error) {
      console.error("Failed to fetch product details:", error);
      toast.error("Failed to load product details");
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user || !accessToken || !product) {
      toast.error("Please log in to add items to cart");
      return;
    }

    setAddingToCart(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-75c53d23/cart`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            productId: product.id,
            sellerId: product.sellerId,
            quantity: quantity,
          }),
        }
      );

      if (response.ok) {
        toast.success(`Added ${quantity} item(s) to cart!`);
      } else {
        toast.error("Failed to add to cart");
      }
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error("Failed to add to cart");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!user || !accessToken || !product) {
      toast.error("Please log in to purchase");
      return;
    }

    // Add to cart first, then redirect to checkout
    await handleAddToCart();
    // In a real app, this would redirect to checkout
    toast.success("Redirecting to checkout...");
  };

  const handleWishlist = async () => {
    if (!user || !accessToken || !product) {
      toast.error("Please log in to add to wishlist");
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-75c53d23/wishlist`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            productId: product.id,
          }),
        }
      );

      if (response.ok) {
        setIsWishlisted(!isWishlisted);
        toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      toast.error("Failed to update wishlist");
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.title,
          text: product?.description,
          url: window.location.href,
        });
      } catch (error) {
        console.log("Error sharing:", error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <Card className="max-w-2xl w-full">
          <CardContent className="p-8 text-center">
            <div className="inline-block w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-muted-foreground">Loading product...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
        <Card className="max-w-2xl w-full">
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground mb-4">Product not found</p>
            <Button onClick={onClose}>Close</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <Card className="max-w-6xl w-full my-8">
        <CardContent className="p-0">
          {/* Header */}
          <div className="p-6 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="p-2 hover:bg-accent rounded-full transition-colors"
                aria-label="Back"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <h2 className="text-2xl">Product Details</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-accent rounded-full transition-colors"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Amazon-style Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6">
            {/* Left Column - Images */}
            <div className="space-y-4">
              {/* Main Image */}
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                {product.images && product.images.length > 0 && product.images[selectedImageIndex] ? (
                  <ImageWithFallback
                    src={product.images[selectedImageIndex]}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-200 to-pink-200 flex items-center justify-center">
                    <span className="text-6xl">📦</span>
                  </div>
                )}
              </div>

              {/* Thumbnail Images */}
              {product.images && product.images.length > 1 && (
                <div className="flex gap-2 overflow-x-auto">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImageIndex(index)}
                      className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                        selectedImageIndex === index ? 'border-purple-600' : 'border-gray-200'
                      }`}
                    >
                      <ImageWithFallback
                        src={image}
                        alt={`${product.title} ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}

              {/* Product Videos */}
              {product.videos && product.videos.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium">Product Videos</h4>
                  {product.videos.map((video, index) => (
                    <video
                      key={index}
                      src={video}
                      controls
                      className="w-full rounded-lg"
                      poster={product.images?.[0]}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Right Column - Product Info */}
            <div className="space-y-6">
              {/* Product Title & Rating */}
              <div>
                <h1 className="text-3xl font-bold mb-2">{product.title}</h1>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < (product.rating || 4.5) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm text-gray-600">
                    {product.rating || 4.5} ({product.reviewCount || 128} reviews)
                  </span>
                </div>
                <Badge variant="outline" className="mb-4">
                  {product.category}
                </Badge>
              </div>

              {/* Price */}
              <div className="border-b pb-4">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  ${product.price.toFixed(2)}
                </div>
                <div className="text-sm text-gray-600">
                  Price includes all applicable taxes
                </div>
              </div>

              {/* Product Description */}
              <div>
                <h3 className="font-semibold mb-2">About this item</h3>
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>

              {/* Quantity Selector */}
              <div>
                <Label htmlFor="quantity" className="text-sm font-medium">Quantity:</Label>
                <div className="flex items-center gap-2 mt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20 text-center"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <div className="flex gap-3">
                  <Button
                    onClick={handleAddToCart}
                    disabled={addingToCart || !product.available}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    {addingToCart ? 'Adding...' : 'Add to Cart'}
                  </Button>
                  <Button
                    onClick={handleBuyNow}
                    disabled={!product.available}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold"
                  >
                    Buy Now
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={handleWishlist}
                    className="flex-1"
                  >
                    <Heart className={`w-4 h-4 mr-2 ${isWishlisted ? 'text-red-500 fill-current' : ''}`} />
                    {isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleShare}
                    className="flex-1"
                  >
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>

              {/* Delivery & Return Info */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <div className="flex items-center gap-2">
                  <Truck className="w-5 h-5 text-green-600" />
                  <span className="text-sm">Free delivery on orders over $25</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <span className="text-sm">30-day return policy</span>
                </div>
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-5 h-5 text-purple-600" />
                  <span className="text-sm">Easy exchanges</span>
                </div>
              </div>

              {/* Seller Info */}
              {seller && (
                <div className="border-t pt-4">
                  <h4 className="font-semibold mb-3">Sold by</h4>
                  <button
                    onClick={() => {
                      onClose();
                      onSellerClick(seller.id);
                    }}
                    className="flex items-center gap-3 p-3 border rounded-lg hover:bg-gray-50 transition-colors w-full"
                  >
                    <ImageWithFallback
                      src={seller.avatar}
                      alt={seller.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div className="text-left">
                      <div className="font-medium">{seller.name}</div>
                      <div className="text-sm text-gray-600">Visit seller store</div>
                    </div>
                  </button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 w-full"
                    onClick={() => {
                      // Open messaging with seller
                      toast.success("Opening chat with seller...");
                    }}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Message Seller
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}