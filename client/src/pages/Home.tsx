import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle2, PlayCircle, Store, Hospital, Building2, Lock, TrendingUp, Clock, Shield, DollarSign } from "lucide-react";
import VideoPlayer from "@/components/VideoPlayer";

export default function Home() {
  const [selectedModule, setSelectedModule] = useState<string | null>(null);

  const aiModules = {
    retail: {
      icon: Store,
      title: "Retail Analytics",
      tagline: "Turn Foot Traffic Into Revenue",
      description: "AI-powered customer analytics, queue management, and theft prevention. Increase sales by 15-25% while reducing shrinkage.",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Replace with actual video
      features: [
        "Customer counting & heat mapping",
        "Queue management alerts",
        "Theft & suspicious behavior detection",
        "Conversion rate tracking",
        "Dwell time analysis"
      ],
      roi: "Average ROI: 6 months | Typical savings: $50K-150K/year",
      color: "from-blue-500 to-cyan-500"
    },
    clinic: {
      icon: Hospital,
      title: "Clinic Management",
      tagline: "Optimize Patient Flow & Safety",
      description: "Streamline clinic operations with AI-powered patient tracking, waiting room management, and compliance monitoring.",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Replace with actual video
      features: [
        "Patient flow optimization",
        "Waiting room occupancy tracking",
        "Staff allocation insights",
        "Hygiene compliance monitoring",
        "Emergency response alerts"
      ],
      roi: "Average ROI: 8 months | Improve patient satisfaction by 40%",
      color: "from-green-500 to-emerald-500"
    },
    workplace: {
      icon: Building2,
      title: "Workplace Analytics",
      tagline: "Maximize Productivity & Accountability",
      description: "AI-powered attendance tracking, productivity monitoring, and workspace optimization. Reduce overtime claims by 40%.",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Replace with actual video
      features: [
        "Facial recognition attendance",
        "Productivity insights",
        "Meeting room utilization",
        "Idle time detection",
        "Automated timesheet generation"
      ],
      roi: "Average ROI: 4 months | Typical savings: $100K-300K/year",
      color: "from-purple-500 to-pink-500"
    },
    access: {
      icon: Lock,
      title: "Access Management",
      tagline: "Secure Your Premises 24/7",
      description: "Advanced access control with facial recognition, unauthorized entry detection, and real-time security alerts.",
      videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Replace with actual video
      features: [
        "Facial recognition access control",
        "Unauthorized entry alerts",
        "Visitor management",
        "Time-based access rules",
        "Security incident logging"
      ],
      roi: "Average ROI: 10 months | Reduce security incidents by 60%",
      color: "from-orange-500 to-red-500"
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section - SME Focused with Strong CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-card py-16 md:py-24">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent"></div>
        
        <div className="container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Strong Value Prop & CTA */}
            <div>
              <Badge variant="secondary" className="mb-4 text-sm font-medium">
                For Small & Medium Businesses
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Turn Your CCTV Into A{" "}
                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Revenue Machine
                </span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
                Deploy AI-powered analytics in hours, not weeks. No infrastructure changes. 
                <strong className="text-foreground"> See ROI in 4-6 months.</strong>
              </p>

              {/* Key Benefits - Quick Scan */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold">Deploy in Hours</div>
                    <div className="text-sm text-muted-foreground">Not weeks or months</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center flex-shrink-0">
                    <DollarSign className="h-5 w-5 text-secondary" />
                  </div>
                  <div>
                    <div className="font-semibold">4-6 Month ROI</div>
                    <div className="text-sm text-muted-foreground">Proven savings</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                    <Shield className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <div className="font-semibold">Use Existing Cameras</div>
                    <div className="text-sm text-muted-foreground">No new hardware</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-chart-3/10 flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="h-5 w-5 text-chart-3" />
                  </div>
                  <div>
                    <div className="font-semibold">$50K-300K Savings</div>
                    <div className="text-sm text-muted-foreground">Per year average</div>
                  </div>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/contact?type=demo">
                  <Button size="lg" className="text-lg px-8 bg-primary hover:bg-primary/90 w-full sm:w-auto">
                    Book a Free Demo
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link href="/products">
                  <Button size="lg" variant="outline" className="text-lg px-8 w-full sm:w-auto">
                    View Pricing
                  </Button>
                </Link>
              </div>

              <p className="text-sm text-muted-foreground mt-4">
                ✓ No credit card required  ✓ Free consultation  ✓ See it live in 30 minutes
              </p>
            </div>

            {/* Right: Featured Video */}
            <div className="relative">
              <div className="aspect-video rounded-xl overflow-hidden border-2 border-primary/20 shadow-2xl">
                <VideoPlayer
                  videoUrl="https://video.wixstatic.com/video/11062b_407e13c69b8041af88725714590d991a/720p/mp4/file.mp4"
                  title="See Cortex41 in Action - Transform Your CCTV"
                  autoPlay
                  loop
                  muted
                  className="h-full"
                />
              </div>
              {/* Trust Badge */}
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-card border border-border rounded-lg px-6 py-3 shadow-lg">
                <p className="text-sm font-semibold">
                  <span className="text-primary">500+</span> SMEs Trust Cortex41
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* AI Modules Section - Product Focused */}
      <section className="py-20 md:py-32 bg-card/30">
        <div className="container">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Choose Your AI Solution</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Purpose-Built AI For Your Business
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Select the AI module that matches your business needs. Each solution is plug-and-play, 
              works with your existing cameras, and delivers measurable ROI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {Object.entries(aiModules).map(([key, module]) => {
              const Icon = module.icon;
              const videoUrls: Record<string, string> = {
                workplace: "https://video.wixstatic.com/video/55cfc3_50d09c89d5894dc1bece1e46c4211f4a/360p/mp4/file.mp4",
                clinic: "https://video.wixstatic.com/video/55cfc3_9867aad8b36b4049a3f29c43de9ac9d7/720p/mp4/file.mp4",
                access: "https://video.wixstatic.com/video/11062b_4275536deb4746ff8061950373e53ab0/720p/mp4/file.mp4",
                retail: "https://video.wixstatic.com/video/11062b_407e13c69b8041af88725714590d991a/720p/mp4/file.mp4"
              };
              
              return (
                <Link key={key} href="/use-cases" className="block group">
                  <Card className="cursor-pointer transition-all duration-300 hover:shadow-2xl hover:scale-105 overflow-hidden h-full border-2 hover:border-primary/50">
                    <div className="relative aspect-square overflow-hidden">
                      {/* Video Background */}
                      <video
                        className="absolute inset-0 w-full h-full object-cover"
                        autoPlay
                        loop
                        muted
                        playsInline
                      >
                        <source src={videoUrls[key]} type="video/mp4" />
                      </video>
                      
                      {/* Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                      
                      {/* Icon Badge */}
                      <div className="absolute top-4 right-4">
                        <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${module.color} flex items-center justify-center shadow-lg`}>
                          <Icon className="h-6 w-6 text-white" />
                        </div>
                      </div>
                      
                      {/* Content Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <h3 className="text-white font-bold text-lg mb-1">{module.title}</h3>
                        <p className="text-white/90 text-sm font-medium">{module.tagline}</p>
                      </div>
                      
                      {/* Hover Play Icon */}
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center">
                          <ArrowRight className="h-8 w-8 text-primary" />
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* Selected Module Details */}
          {selectedModule && (
            <div className="max-w-5xl mx-auto">
              <Card className="border-2 border-primary">
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Video */}
                    <div>
                      <div className="aspect-video rounded-lg overflow-hidden bg-muted mb-4">
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                          <PlayCircle className="h-16 w-16 text-primary" />
                          {/* Replace with actual video */}
                          {/* <iframe 
                            src={aiModules[selectedModule as keyof typeof aiModules].videoUrl}
                            className="w-full h-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe> */}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">
                        {aiModules[selectedModule as keyof typeof aiModules].description}
                      </p>
                      <div className="bg-secondary/10 rounded-lg p-4 border border-secondary/20">
                        <p className="text-sm font-semibold text-secondary">
                          {aiModules[selectedModule as keyof typeof aiModules].roi}
                        </p>
                      </div>
                    </div>

                    {/* Features & CTA */}
                    <div>
                      <h3 className="text-2xl font-bold mb-4">Key Features</h3>
                      <ul className="space-y-3 mb-6">
                        {aiModules[selectedModule as keyof typeof aiModules].features.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="space-y-3">
                        <Link href="/contact?type=demo" className="block">
                          <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                            Book a Demo - See It Live
                            <ArrowRight className="ml-2 h-5 w-5" />
                          </Button>
                        </Link>
                        <Link href={`/products?module=${selectedModule}`} className="block">
                          <Button size="lg" variant="outline" className="w-full">
                            View Pricing & Packages
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </section>

      {/* Starter Kits - Simple Pricing */}
      <section className="py-20 md:py-32">
        <div className="container">
          <div className="text-center mb-16">
            <Badge variant="outline" className="mb-4">Simple, Transparent Pricing</Badge>
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              Quick Start Kits
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Choose your kit size, pick your AI module. Everything included. Deploy in hours.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* 5 Camera Kit */}
            <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-xl">
              <CardHeader>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="secondary">For Smaller SMEs</Badge>
                  <span className="text-4xl font-bold text-primary">5</span>
                </div>
                <CardTitle className="text-2xl">Quick Start Kit</CardTitle>
                <CardDescription className="text-lg">
                  5 Camera Licenses + AI Module of Your Choice
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center py-4">
                  <div className="text-5xl font-bold mb-2">$9,999</div>
                  <div className="text-muted-foreground">One-time payment + $1,499/year maintenance</div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>AI Machine (Industrial Grade)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>5 Camera Licenses (Lifetime)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Choose 1 AI Module</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>24/7 Technical Support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Cloud Dashboard & Mobile App</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Free Installation & Training</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <Link href="/contact?type=demo&kit=5" className="w-full">
                  <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                    Book a Demo
                  </Button>
                </Link>
                <Link href="/products/starter-kit-5" className="w-full">
                  <Button size="lg" variant="outline" className="w-full">
                    View Details
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            {/* 10 Camera Kit */}
            <Card className="border-2 border-primary hover:border-primary transition-all duration-300 hover:shadow-xl relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
              </div>
              <CardHeader>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="secondary">For Growing SMEs</Badge>
                  <span className="text-4xl font-bold text-primary">10</span>
                </div>
                <CardTitle className="text-2xl">Quick Start Kit</CardTitle>
                <CardDescription className="text-lg">
                  10 Camera Licenses + AI Module of Your Choice
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="text-center py-4">
                  <div className="text-5xl font-bold mb-2">$17,999</div>
                  <div className="text-muted-foreground">One-time payment + $2,499/year maintenance</div>
                  <Badge variant="secondary" className="mt-2">Save $5,000 vs 2x Kit 5</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>AI Machine (Industrial Grade)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>10 Camera Licenses (Lifetime)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Choose 1 AI Module</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span><strong>Priority</strong> 24/7 Support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Advanced Analytics Dashboard</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Dedicated Account Manager</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Free Installation & Training</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-3">
                <Link href="/contact?type=demo&kit=10" className="w-full">
                  <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                    Book a Demo
                  </Button>
                </Link>
                <Link href="/products/starter-kit-10" className="w-full">
                  <Button size="lg" variant="outline" className="w-full">
                    View Details
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>

          <div className="text-center mt-12">
            <p className="text-lg text-muted-foreground mb-4">
              Need more cameras or a custom solution?
            </p>
            <Link href="/contact?type=custom">
              <Button size="lg" variant="outline">
                Contact Us for Enterprise Pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Social Proof / Trust Section */}
      <section className="py-20 bg-card/50">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Trusted by SMEs Across the UAE & Europe
            </h2>
            <p className="text-xl text-muted-foreground">
              Join hundreds of businesses saving time and money with Cortex41
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card>
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-primary mb-2">40%</div>
                <div className="text-lg font-semibold mb-2">Reduced Overtime Claims</div>
                <div className="text-sm text-muted-foreground">
                  Manufacturing company, 200 employees
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-primary mb-2">25%</div>
                <div className="text-lg font-semibold mb-2">Increased Sales</div>
                <div className="text-sm text-muted-foreground">
                  Retail chain, 5 locations
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-4xl font-bold text-primary mb-2">4 Months</div>
                <div className="text-lg font-semibold mb-2">Average ROI</div>
                <div className="text-sm text-muted-foreground">
                  Across all SME customers
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to Transform Your Business?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Book a free demo and see Cortex41 in action. No commitment, no credit card required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact?type=demo">
                <Button size="lg" className="text-lg px-12 bg-primary hover:bg-primary/90">
                  Book Your Free Demo Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/contact?type=consultation">
                <Button size="lg" variant="outline" className="text-lg px-12">
                  Schedule a Consultation
                </Button>
              </Link>
            </div>
            <p className="text-sm text-muted-foreground mt-6">
              Available in Dubai, Abu Dhabi, and Lisbon | Serving SMEs worldwide
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

