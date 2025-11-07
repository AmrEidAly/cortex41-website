import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/contexts/CartContext";
import { ShoppingCart, Check, ArrowLeft, Truck } from "lucide-react";
import { Link, useRoute } from "wouter";
import PricingContactForm from "@/components/PricingContactForm";
import { ProductVideoPlayer } from "@/components/ProductVideoPlayer";

// Product data - in a real app, this would come from the database
const products = [
  {
    id: "logistics-transport",
    name: "Transport & Storage (Logistics)",
    category: "Logistics",
    description: "Comprehensive AI-powered solution for logistics and warehouse operations",
    longDescription: `Transform your logistics operations with our advanced AI analytics platform. This solution provides real-time monitoring, predictive maintenance, and intelligent routing for transport and storage facilities.

Key capabilities include vehicle tracking, load optimization, warehouse space management, and automated inventory control. Our AI algorithms analyze traffic patterns, delivery routes, and storage efficiency to maximize operational performance.

Perfect for logistics companies, warehousing operations, and distribution centers looking to modernize their infrastructure with minimal hardware investment.`,
    features: [
      "Real-time vehicle and asset tracking",
      "Automated inventory management",
      "Route optimization and traffic analysis",
      "Predictive maintenance alerts",
      "Load balancing and space optimization",
      "Integration with existing warehouse systems",
      "Mobile app for drivers and warehouse staff",
      "Customizable dashboards and reporting",
    ],
    licenses: 5,
    icon: Truck,
    image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80",
    videoUrl: undefined, // Add video URL here for looping preview
  },
  // Add more products as needed
];

export default function ProductDetail() {
  const [, params] = useRoute("/products/:id");
  const { addItem } = useCart();
  const [showPricingForm, setShowPricingForm] = useState(false);
  
  const product = products.find(p => p.id === params?.id) || products[0];

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: 0, // Contact for pricing
      quantity: 1,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm sticky top-0 z-50 bg-background/80">
        <div className="container mx-auto px-4 py-4">
          <Link href="/products">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Products
            </Button>
          </Link>
        </div>
      </header>

      {/* Product Detail */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-12">
          {/* Product Image/Video */}
          <div>
            <Card className="overflow-hidden">
              {(product as any).videoUrl ? (
                <ProductVideoPlayer
                  videoUrl={(product as any).videoUrl}
                  fallbackImageUrl={product.image}
                  productName={product.name}
                  className="w-full h-[500px] bg-black"
                />
              ) : (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-[500px] object-cover"
                />
              )}
            </Card>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <Badge className="mb-4">{product.category}</Badge>
              <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
              <p className="text-xl text-muted-foreground mb-6">
                {product.description}
              </p>
            </div>

            <div className="flex items-center gap-4">
              <Button
                size="lg"
                onClick={() => setShowPricingForm(true)}
                className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Get Pricing
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>{product.licenses} licenses included</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Enterprise-grade AI analytics</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>24/7 technical support</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Detailed Description */}
        <div className="mt-16 grid md:grid-cols-2 gap-12">
          <div>
            <h2 className="text-2xl font-bold mb-6">About This Solution</h2>
            <div className="prose prose-invert max-w-none">
              {product.longDescription.split('\n\n').map((paragraph, i) => (
                <p key={i} className="text-muted-foreground mb-4">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-6">Key Features</h2>
            <div className="space-y-3">
              {product.features.map((feature, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-muted-foreground">{feature}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <Card className="mt-16 bg-gradient-to-r from-purple-900/20 to-cyan-900/20 border-purple-500/20">
          <CardContent className="py-12 text-center">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Transform Your Operations?
            </h2>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Contact our team to discuss your specific requirements and get a customized quote
            </p>
            <div className="flex gap-4 justify-center">
              <Button
                size="lg"
                onClick={() => setShowPricingForm(true)}
                className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Get Pricing
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pricing Contact Form */}
        <PricingContactForm
          isOpen={showPricingForm}
          onOpenChange={setShowPricingForm}
          productName={product.name}
          productId={product.id}
        />
      </div>
    </div>
  );
}

