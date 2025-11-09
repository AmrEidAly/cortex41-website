import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { motion } from "framer-motion";
import { 
  ArrowRight, 
  Check,
  Package,
  Zap,
  Shield,
  Clock,
  TrendingUp,
  DollarSign,
  Sparkles,
  Store,
  Building2,
  Factory,
  HardHat,
  Hospital,
  Home,
  Fuel,
  Briefcase,
  Car,
  DoorOpen,
  QrCode,
  Truck,
  ShoppingBag
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { Search, X, ShoppingCart } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { toast } from "sonner";
import PricingContactForm from "@/components/PricingContactForm";
import { ProductVideoPlayer } from "@/components/ProductVideoPlayer";
import { useTranslation } from "react-i18next";

// Product data from Excel
// Note: videoUrl can be added to each product for looping video preview
const products = [
  {
    id: "CRTX-41-TR-ST-V0010",
    name: "Transport & Storage",
    description: "Comprehensive security monitoring for goods and personnel",
    price: 8000,
    features: [
      "Warehouse Security",
      "Inventory Management",
      "Vehicle Tracking",
      "Fire Safety",
      "Access Control",
      "Transaction Monitoring"
    ],
    licenses: 5,
    icon: "Truck",
    gradient: "from-blue-500 to-cyan-500",
    category: "Logistics",
    videoUrl: undefined // Add video URL here
  },
  {
    id: "CRTX-41-RS-FM-V0010",
    name: "Real Estate & Facility Management",
    description: "Comprehensive security solution for residential and commercial properties",
    price: 8000,
    features: [
      "Property Security",
      "Access Management",
      "Occupancy Monitoring",
      "Theft Prevention",
      "Vehicle Management",
      "Incident Investigation",
      "Crowd Management",
      "Abandoned Object Detection",
      "Criminal Investigation",
      "Infrastructure Protection",
      "Emergency Response",
      "Traffic Monitoring"
    ],
    licenses: 5,
    icon: "Building2",
    gradient: "from-purple-500 to-pink-500",
    category: "Real Estate"
  },
  {
    id: "CRTX-41-RT-SH-V0010",
    name: "Retail & Shopping Malls",
    description: "Comprehensive theft and fraud prevention",
    price: 7000,
    features: [
      "Loss Prevention",
      "Customer Analytics",
      "Queue Management",
      "Inventory Control",
      "Staff Monitoring",
      "Store Security",
      "Transaction Security"
    ],
    licenses: 5,
    icon: "ShoppingBag",
    gradient: "from-cyan-500 to-blue-500",
    category: "Retail"
  },
  {
    id: "CRTX-41-HL-CL-V0010",
    name: "Healthcare & Clinics",
    description: "Monitoring patient areas for safety and security",
    price: 7000,
    features: [
      "Patient Safety",
      "Patient & Visitors Identification",
      "Emergency Response",
      "Staff Monitoring",
      "Access Control",
      "Clinic Doctors Efficiency",
      "Dwell Times"
    ],
    licenses: 5,
    icon: "Hospital",
    gradient: "from-green-500 to-emerald-500",
    category: "Healthcare"
  },
  {
    id: "CRTX-41-FC-IN-V0010",
    name: "Factories & Industrial",
    description: "Worker safety and hazard detection",
    price: 10000,
    features: [
      "Safety Monitoring",
      "Equipment Protection",
      "Access Control",
      "Fire Prevention",
      "Perimeter Security"
    ],
    licenses: 5,
    icon: "Factory",
    gradient: "from-orange-500 to-red-500",
    category: "Industrial"
  },
  {
    id: "CRTX-41-CN-ST-V0010",
    name: "Construction Site",
    description: "Construction site monitoring and protection",
    price: 15000,
    features: [
      "Site Security",
      "Safety Compliance",
      "Equipment Monitoring",
      "Access Control"
    ],
    licenses: 5,
    icon: "HardHat",
    gradient: "from-yellow-500 to-orange-500",
    category: "Construction"
  },
  {
    id: "CRTX-41-RE-CM-V0010",
    name: "Residential Compounds",
    description: "Comprehensive residential compound security and monitoring",
    price: 8000,
    features: [
      "Parking Zones Abidance",
      "Unleashed Pets",
      "Unattended Pets",
      "Unattended Children",
      "Fall Detection",
      "Littering",
      "Fighting",
      "Gate Access ANPR & Residents Verification"
    ],
    licenses: 5,
    icon: "Home",
    gradient: "from-indigo-500 to-purple-500",
    category: "Residential"
  },
  {
    id: "CRTX-41-OL-GS-V0010",
    name: "Oil & Gas",
    description: "Worker safety and hazard detection for oil and gas facilities",
    price: 10000,
    features: [
      "Safety Monitoring",
      "Equipment Protection",
      "Access Control",
      "Fire Prevention",
      "Perimeter Security",
      "Site Security",
      "Safety Compliance",
      "Equipment Monitoring"
    ],
    licenses: 5,
    icon: "Fuel",
    gradient: "from-red-500 to-orange-500",
    category: "Energy"
  },
  {
    id: "CRTX-41-OF-WP-V0010",
    name: "Office & Work Place",
    description: "Employees Facility Presence, Productivity, Behavior, Access Control",
    price: 5000,
    features: [
      "Employees Facility Presence",
      "Productivity Monitoring",
      "Behavior Analysis",
      "Access Control"
    ],
    licenses: 5,
    icon: "Briefcase",
    gradient: "from-blue-500 to-purple-500",
    category: "Office"
  },
  {
    id: "CRTX-41-OF-WP-V0011",
    name: "Automated Gate Access",
    description: "Parking, Compound and Car Gate Automated Access",
    price: 8000,
    features: [
      "Vehicle ANPR",
      "Color Detection",
      "Shape Recognition",
      "Driver Facial Recognition"
    ],
    licenses: 5,
    icon: "Car",
    gradient: "from-teal-500 to-cyan-500",
    category: "Access Control"
  },
  {
    id: "CRTX-41-OF-WP-V0012",
    name: "Door Access",
    description: "All Door type Access",
    price: 7500,
    features: [
      "Any Door Access through Normal CCTV Camera",
      "Facial Recognition",
      "Real-time Monitoring",
      "Access Logs"
    ],
    licenses: 5,
    icon: "DoorOpen",
    gradient: "from-pink-500 to-rose-500",
    category: "Access Control"
  },
  {
    id: "CRTX-41-OF-WP-V0013",
    name: "OCR-Label Reading-QR Code",
    description: "Skill to Read Labels, Serial Numbers and QR Codes",
    price: 10000,
    features: [
      "Label Reading",
      "Serial Number Recognition",
      "QR Code Scanning",
      "Barcode Detection"
    ],
    licenses: 5,
    icon: "QrCode",
    gradient: "from-violet-500 to-purple-500",
    category: "Automation"
  }
];

// Categories will be dynamically translated in the component

// Benefits will be dynamically translated in the component

// Helper function to translate product data
function getTranslatedProduct(product: any, t: any) {
  const productKey = product.id.split('-')[2].toLowerCase();
  const translationMap: { [key: string]: string } = {
    'tr': 'transport',
    'rs': 'realEstate',
    'rt': 'retail',
    'hl': 'healthcare',
    'fc': 'factories',
    'cn': 'construction',
    're': 'residential',
    'ol': 'oilGas',
    'of': 'office',
  };
  
  const mappedKey = translationMap[productKey] || productKey;
  
  return {
    ...product,
    name: t(`products.${mappedKey}.name`) || product.name,
    description: t(`products.${mappedKey}.description`) || product.description,
    category: t(`products.${mappedKey}.category`) || product.category,
    features: product.features.map((feature: string, index: number) => 
      t(`products.${mappedKey}.features.${index}`) || feature
    )
  };
}

export default function Products() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProductForPricing, setSelectedProductForPricing] = useState<any>(null);
  const { addItem } = useCart();

  // Translate all products
  const translatedProducts = products.map(p => getTranslatedProduct(p, t));
  const translatedCategories = [t('common.all'), ...Array.from(new Set(translatedProducts.map(p => p.category)))];
  
  // Define benefits with translations
  const benefits = [
    {
      icon: Clock,
      title: t('products.features.easySetup') || 'Deploy in Hours',
      description: t('products.features.easySetupDesc') || 'Plug and play setup. No complex installation or configuration required.'
    },
    {
      icon: DollarSign,
      title: t('products.features.aiIncluded') || 'Zero Hardware Investment',
      description: t('products.features.aiIncludedDesc') || 'AI machine included. Just connect your existing CCTV cameras.'
    },
    {
      icon: TrendingUp,
      title: t('products.features.quickROI') || '4-6 Month ROI',
      description: t('products.features.quickROIDesc') || 'See measurable returns quickly through operational efficiencies.'
    },
    {
      icon: Shield,
      title: t('products.features.security') || 'Enterprise Security',
      description: t('products.features.securityDesc') || 'Bank-grade encryption. Your data stays secure and private.'
    }
  ];

  const filteredProducts = translatedProducts.filter(product => {
    // Filter by category - check if selectedCategory is 'All' (initial state) or matches the translated 'All' or matches product category
    const isShowingAll = selectedCategory === 'All' || selectedCategory === t('common.all');
    const matchesCategory = isShowingAll || product.category === selectedCategory;
    
    // Filter by search query
    const matchesSearch = searchQuery === "" || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.features.some(feature => feature.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[40vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-background via-background/95 to-background">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="mb-6 px-6 py-2 text-sm bg-gradient-to-r from-primary/20 to-secondary/20 border-primary/30">
              <Package className="w-4 h-4 mr-2" />
              {t('products.industrySpecific')}
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Cortex41
              <span className="block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                {t('products.title')}
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8">
              {t('products.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-gradient-to-r from-primary to-secondary">
                Get Started
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              <Button size="lg" variant="outline">
                Book a Demo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full border-2 hover:border-primary/50 transition-colors">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                    <benefit.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Search and Category Filter */}
      <section className="py-8 border-y bg-card/30">
        <div className="container mx-auto px-4">
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder="Search products by name, description, or features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-10 h-12 text-base"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
          
          {/* Category Filters */}
          <div className="flex flex-wrap gap-3 justify-center">
            {translatedCategories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                onClick={() => setSelectedCategory(category)}
                className={selectedCategory === category ? "bg-gradient-to-r from-primary to-secondary" : ""}
              >
                {category}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-20 container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full border-2 hover:border-primary/50 transition-all hover:shadow-lg group">
                <CardHeader>
                  {/* Video Preview */}
                  <div className="mb-4 -mx-6 -mt-6">
                    <ProductVideoPlayer
                      videoUrl={(product as any).videoUrl}
                      productName={product.name}
                      className="w-full aspect-video bg-black rounded-t-lg overflow-hidden"
                    />
                  </div>

                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {(() => {
                        const iconMap: Record<string, any> = {
                          Truck: Truck,
                          Building2: Building2,
                          ShoppingBag: ShoppingBag,
                          Hospital: Hospital,
                          Factory: Factory,
                          HardHat: HardHat,
                          Home: Home,
                          Fuel: Fuel,
                          Briefcase: Briefcase,
                          Car: Car,
                          DoorOpen: DoorOpen,
                          QrCode: QrCode
                        };
                        const IconComponent = iconMap[product.icon];
                        return IconComponent ? <IconComponent className="w-6 h-6 text-primary" /> : null;
                      })()}
                    </div>
                    <Badge>{product.category}</Badge>
                  </div>
                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                    {product.name}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {product.description}
                  </CardDescription>
                </CardHeader>

                <CardContent>
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground">
                      Includes {product.licenses} camera licenses
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-semibold mb-3">Key Features:</p>
                    {product.features.slice(0, 4).map((feature) => (
                      <div key={feature} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                    {product.features.length > 4 && (
                      <p className="text-sm text-muted-foreground italic">
                        +{product.features.length - 4} more features
                      </p>
                    )}
                  </div>
                </CardContent>

                <CardFooter className="flex flex-col gap-3">
                  <div className="w-full space-y-2">
                    <p className="text-center text-lg font-semibold text-primary">
                      Please contact us for pricing
                    </p>
                    <Button 
                      size="lg" 
                      className="w-full bg-gradient-to-r from-primary to-secondary"
                      onClick={() => setSelectedProductForPricing(product)}
                    >
                      <ShoppingCart className="mr-2 w-4 h-4" />
                      Get Pricing
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 container mx-auto px-4">
        <Card className="relative overflow-hidden border-2">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10" />
          <div className="relative p-12 text-center space-y-6">
            <h2 className="text-4xl font-bold">
              Need a Custom Solution?
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              We can tailor our AI solutions to your specific industry needs and requirements
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/contact">
                <Button size="lg" className="bg-gradient-to-r from-primary to-secondary">
                  Contact Sales
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Button size="lg" variant="outline">
                Schedule Consultation
              </Button>
            </div>
          </div>
        </Card>
      </section>

      {/* Pricing Contact Form */}
      {selectedProductForPricing && (
        <PricingContactForm
          isOpen={!!selectedProductForPricing}
          onOpenChange={(open) => {
            if (!open) setSelectedProductForPricing(null);
          }}
          productName={selectedProductForPricing.name}
          productId={selectedProductForPricing.id}
        />
      )}
    </div>
  );
}

