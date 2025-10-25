import React, { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "./AuthContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Clock, MapPin, Phone, User, X, Truck, Receipt, Download } from "lucide-react";
import { projectId, publicAnonKey } from "../utils/supabase/info";

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  images: string[];
}

interface Seller {
  id: string;
  name: string;
  location: { city: string; lat: number; lng: number };
  phone: string;
}

interface CODOrderProps {
  product: Product;
  seller: Seller;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

export function CODOrder({
  product,
  seller,
  onClose,
  onSuccess,
}: CODOrderProps) {
  const [formData, setFormData] = useState({
    quantity: 1,
    deliveryAddress: "",
    deliveryPhone: "",
    deliveryNotes: "",
    preferredDeliveryTime: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [estimatedDelivery, setEstimatedDelivery] = useState<string | null>(null);
  const [assignedDeliveryPerson, setAssignedDeliveryPerson] = useState<any>(null);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const { user, accessToken } = useAuth();

  const calculateDeliveryTime = () => {
    const baseTime = 30;
    const randomDelay = Math.floor(Math.random() * 60);
    const totalMinutes = baseTime + randomDelay;

    const deliveryTime = new Date();
    deliveryTime.setMinutes(deliveryTime.getMinutes() + totalMinutes);

    return deliveryTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const assignDeliveryPerson = async () => {
    const deliveryPersons = [
      { id: 'delivery-1', name: 'Ahmed Hassan', phone: '+251911234567', rating: 4.8 },
      { id: 'delivery-2', name: 'Fatima Ali', phone: '+251922345678', rating: 4.6 },
      { id: 'delivery-3', name: 'Mohammed Ibrahim', phone: '+251933456789', rating: 4.9 }
    ];

    const assignedPerson = deliveryPersons.reduce((best, current) => 
      current.rating > best.rating ? current : best
    );

    setAssignedDeliveryPerson(assignedPerson);
    console.log('Assigned delivery person:', assignedPerson);
    return assignedPerson;
  };

  const generateReceipt = () => {
    if (!orderId || !assignedDeliveryPerson) return null;

    return {
      orderId,
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      product: {
        name: product.title,
        price: product.price,
        quantity: formData.quantity,
        total: product.price * formData.quantity
      },
      seller: {
        name: seller.name,
        phone: seller.phone,
        location: seller.location.city
      },
      delivery: {
        person: assignedDeliveryPerson.name,
        phone: assignedDeliveryPerson.phone,
        address: formData.deliveryAddress,
        contact: formData.deliveryPhone,
        estimatedTime: estimatedDelivery
      },
      paymentMethod: 'Cash on Delivery',
      status: 'Confirmed'
    };
  };

  const downloadReceipt = () => {
    const receipt = generateReceipt();
    if (!receipt) {
      toast.error("Receipt not available yet");
      return;
    }

    const receiptText = `
ADEYLINK ORDER RECEIPT
======================

Order ID: ${receipt.orderId}
Date: ${receipt.date}
Time: ${receipt.time}

PRODUCT DETAILS:
- Product: ${receipt.product.name}
- Price: $${receipt.product.price.toFixed(2)}
- Quantity: ${receipt.product.quantity}
- Total: $${receipt.product.total.toFixed(2)}

SELLER INFORMATION:
- Name: ${receipt.seller.name}
- Phone: ${receipt.seller.phone}
- Location: ${receipt.seller.location}

DELIVERY INFORMATION:
- Delivery Person: ${receipt.delivery.person}
- Phone: ${receipt.delivery.phone}
- Address: ${receipt.delivery.address}
- Contact: ${receipt.delivery.contact}
- Estimated Delivery: ${receipt.delivery.estimatedTime}

PAYMENT: ${receipt.paymentMethod}
STATUS: ${receipt.status}

Thank you for shopping with AdeyLink!
    `.trim();

    try {
      const blob = new Blob([receiptText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `adeylink-receipt-${receipt.orderId}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Receipt downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download receipt');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      console.log('Submitting order:', { product, seller, formData });

      const deliveryTime = calculateDeliveryTime();
      setEstimatedDelivery(deliveryTime);

      // Create order data
      const orderData = {
        productId: product.id,
        sellerId: seller.id,
        buyerId: user?.id,
        quantity: formData.quantity,
        totalAmount: product.price * formData.quantity,
        deliveryAddress: formData.deliveryAddress,
        deliveryPhone: formData.deliveryPhone,
        deliveryNotes: formData.deliveryNotes,
        preferredDeliveryTime: formData.preferredDeliveryTime,
        estimatedDeliveryTime: deliveryTime,
        status: "pending",
      };

      console.log('Order data:', orderData);

      // Try to submit to backend
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-75c53d23/cod-order`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(orderData),
        }
      );

      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Backend error:', errorData);
        throw new Error(errorData.error || "Failed to place order");
      }

      const data = await response.json();
      console.log('Order response:', data);

      // Generate order ID if not provided
      const finalOrderId = data.orderId || data.id || `order-${Date.now()}`;
      setOrderId(finalOrderId);

      // Assign delivery person
      const deliveryPerson = await assignDeliveryPerson();

      toast.success(
        `Order placed successfully! Order #${finalOrderId}\nDelivery assigned to: ${deliveryPerson.name}`
      );

      // Show receipt option
      setShowReceipt(true);

      // Call success callback
      onSuccess(finalOrderId);

    } catch (err: any) {
      console.error('Order submission error:', err);
      setError(err.message || "Failed to place order");
      toast.error(err.message || "Failed to place order");
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = product.price * formData.quantity;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Cash on Delivery Order
              </CardTitle>
              <CardDescription>
                Place your order and pay when the delivery person arrives
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-2 hover:bg-accent rounded-full"
            >
              <X className="w-5 h-5" />
            </Button>
          </div>
        </CardHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1">
          <CardContent className="space-y-6 flex-1 overflow-y-auto">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            {/* Product Info */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">Order Details</h3>
              <div className="flex items-start gap-3">
                {product.images && product.images[0] ? (
                  <img
                    src={product.images[0]}
                    alt={product.title}
                    className="w-16 h-16 object-cover rounded"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-200 rounded flex items-center justify-center">
                    📦
                  </div>
                )}
                <div className="flex-1">
                  <h4 className="font-medium">{product.title}</h4>
                  <p className="text-sm text-gray-600 mb-2">
                    {product.description}
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="font-medium">
                      ${product.price.toFixed(2)} each
                    </span>
                    <Badge variant="outline">COD Available</Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Seller Info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2 flex items-center gap-2">
                <User className="w-4 h-4" />
                Seller Information
              </h3>
              <div className="text-sm space-y-1">
                <p>
                  <strong>Name:</strong> {seller.name}
                </p>
                <p className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <strong>Location:</strong> {seller.location.city}
                </p>
                <p className="flex items-center gap-1">
                  <Phone className="w-3 h-3" />
                  <strong>Phone:</strong> {seller.phone}
                </p>
              </div>
            </div>

            {/* Order Form */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity *</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      quantity: parseInt(e.target.value) || 1,
                    })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryAddress">Delivery Address *</Label>
                <Textarea
                  id="deliveryAddress"
                  placeholder="Enter your complete delivery address..."
                  value={formData.deliveryAddress}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      deliveryAddress: e.target.value,
                    })
                  }
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryPhone">Delivery Phone Number *</Label>
                <Input
                  id="deliveryPhone"
                  type="tel"
                  placeholder="+251912345678"
                  value={formData.deliveryPhone}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryPhone: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="preferredDeliveryTime">
                  Preferred Delivery Time
                </Label>
                <Input
                  id="preferredDeliveryTime"
                  type="datetime-local"
                  value={formData.preferredDeliveryTime}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      preferredDeliveryTime: e.target.value,
                    })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryNotes">Delivery Notes (Optional)</Label>
                <Textarea
                  id="deliveryNotes"
                  placeholder="Any special instructions for delivery..."
                  value={formData.deliveryNotes}
                  onChange={(e) =>
                    setFormData({ ...formData, deliveryNotes: e.target.value })
                  }
                  rows={2}
                />
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">Order Summary</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Product Price:</span>
                  <span>
                    ${product.price.toFixed(2)} × {formData.quantity}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee:</span>
                  <span>Free</span>
                </div>
                <div className="flex justify-between font-medium text-lg border-t pt-2">
                  <span>Total Amount:</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* COD Information */}
            <div className="bg-yellow-50 p-4 rounded-lg">
              <h3 className="font-medium mb-2">Cash on Delivery Information</h3>
              <ul className="text-sm space-y-1">
                <li>• Pay only when your order arrives</li>
                <li>• No upfront payment required</li>
                <li>• Delivery person will contact you before arrival</li>
                <li>• You can track your delivery in real-time</li>
                <li>• 2-day return policy available</li>
              </ul>
            </div>

            {estimatedDelivery && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Estimated Delivery Time
                </h3>
                <p className="text-lg font-medium text-blue-700">
                  Your order will arrive by {estimatedDelivery}
                </p>
              </div>
            )}

            {/* Delivery Assignment */}
            {assignedDeliveryPerson && (
              <div className="bg-purple-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Truck className="w-4 h-4" />
                  Delivery Assigned
                </h3>
                <div className="space-y-2 text-sm">
                  <p><strong>Delivery Person:</strong> {assignedDeliveryPerson.name}</p>
                  <p><strong>Phone:</strong> {assignedDeliveryPerson.phone}</p>
                  <p><strong>Rating:</strong> ⭐ {assignedDeliveryPerson.rating}/5</p>
                  <p className="text-purple-700 font-medium">
                    Your delivery person will contact you before arrival
                  </p>
                </div>
              </div>
            )}

            {/* Receipt Section */}
            {showReceipt && orderId && (
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <Receipt className="w-4 h-4" />
                  Order Receipt
                </h3>
                <div className="space-y-2 text-sm mb-4">
                  <p><strong>Order ID:</strong> {orderId}</p>
                  <p><strong>Status:</strong> Confirmed</p>
                  <p><strong>Payment:</strong> Cash on Delivery</p>
                  <p><strong>Total:</strong> ${totalAmount.toFixed(2)}</p>
                </div>
                <Button
                  onClick={downloadReceipt}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Receipt
                </Button>
              </div>
            )}
          </CardContent>

          {/* Fixed footer with submit button */}
          <CardFooter className="flex gap-3 bg-card border-t p-4 mt-auto">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Exit
            </Button>
            <Button
              type="submit"
              disabled={
                loading ||
                !formData.deliveryAddress.trim() ||
                !formData.deliveryPhone.trim() ||
                formData.quantity < 1
              }
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {loading ? "Placing Order..." : "Place COD Order"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}