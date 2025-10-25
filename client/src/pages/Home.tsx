import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, CheckCircle2, Building2, ShoppingBag, Hotel, Factory, HardHat, Video, Brain, Zap } from "lucide-react";

export default function Home() {
  const [activeUseCase, setActiveUseCase] = useState("office");

  const useCases = {
    office: {
      icon: Building2,
      title: "Office",
      description: "Cortex41 tracks employee attendance with AI-powered facial recognition, eliminating manual logins and enabling precise time-in-office records. Optional internal coverage enables productivity insights like idle time or excessive mobile use.",
      features: [
        "Access control",
        "Attendance tracking",
        "Productivity monitoring",
        "Idle time detection",
        "Phone use tracking"
      ],
      benefits: {
        productivity: ["Optimize workforce management", "Increase accountability"],
        costs: ["Reduce overtime claims", "Lower admin costs"]
      },
      image: "/api/placeholder/600/400"
    },
    retail: {
      icon: ShoppingBag,
      title: "Retail & Malls",
      description: "Transform your retail space with AI-powered customer analytics, queue management, and theft prevention. Understand customer behavior and optimize store layouts for maximum conversion.",
      features: [
        "Customer counting",
        "Queue management",
        "Heat mapping",
        "Theft detection",
        "Dwell time analysis"
      ],
      benefits: {
        productivity: ["Optimize staff allocation", "Improve customer experience"],
        costs: ["Reduce shrinkage", "Lower security costs"]
      },
      image: "/api/placeholder/600/400"
    },
    hotels: {
      icon: Hotel,
      title: "Hotels & Restaurants",
      description: "Enhance guest experience and operational efficiency with AI-powered monitoring. Track occupancy, manage queues, and ensure safety compliance across your hospitality venues.",
      features: [
        "Occupancy monitoring",
        "Queue management",
        "Safety compliance",
        "Staff tracking",
        "Guest analytics"
      ],
      benefits: {
        productivity: ["Enhance guest satisfaction", "Optimize operations"],
        costs: ["Reduce labor costs", "Improve efficiency"]
      },
      image: "/api/placeholder/600/400"
    },
    factories: {
      icon: Factory,
      title: "Factories & Industrial",
      description: "With 80+ capabilities, our Industrial Solutions require a dedicated approach for each case. Monitor safety compliance, track productivity, and optimize workflows in real-time.",
      features: [
        "Safety compliance",
        "PPE detection",
        "Productivity tracking",
        "Quality control",
        "Hazard detection"
      ],
      benefits: {
        productivity: ["Improve safety", "Increase efficiency"],
        costs: ["Reduce accidents", "Lower insurance costs"]
      },
      image: "/api/placeholder/600/400"
    },
    construction: {
      icon: HardHat,
      title: "Construction",
      description: "Ensure site safety and compliance with AI-powered monitoring. Track worker presence, detect safety violations, and monitor equipment usage across your construction sites.",
      features: [
        "Site safety monitoring",
        "PPE compliance",
        "Worker tracking",
        "Equipment monitoring",
        "Unauthorized access detection"
      ],
      benefits: {
        productivity: ["Enhance site safety", "Improve compliance"],
        costs: ["Reduce accidents", "Lower liability"]
      },
      image: "/api/placeholder/600/400"
    }
  };

  const currentUseCase = useCases[activeUseCase as keyof typeof useCases];
  const UseCaseIcon = currentUseCase.icon;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-background to-card py-20 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent"></div>
        
        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 text-sm font-medium">
              AI-Powered Computer Vision
            </Badge>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 bg-gradient-to-r from-foreground via-primary to-secondary bg-clip-text text-transparent leading-tight">
              Transform Your CCTV Into Intelligent Insights
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Plug & play AI solutions that turn your existing cameras into powerful business intelligence tools. No infrastructure changes needed.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/get-started">
                <Button size="lg" className="text-lg px-8 bg-primary hover:bg-primary/90">
                  Get Started
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline" className="text-lg px-8">
                  View Products
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Highlight */}
      <section className="py-16 bg-card/50">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Video className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Use Existing Cameras</h3>
              <p className="text-muted-foreground">
                Works with your current CCTV infrastructure. No need for expensive hardware upgrades.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 rounded-full bg-secondary/10 flex items-center justify-center mb-4">
                <Brain className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">AI-Powered Analytics</h3>
              <p className="text-muted-foreground">
                Advanced computer vision algorithms provide real-time insights and actionable data.
              </p>
            </div>
            <div className="flex flex-col items-center text-center p-6">
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mb-4">
                <Zap className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Plug & Play Setup</h3>
              <p className="text-muted-foreground">
                Quick deployment with minimal configuration. Start getting insights in hours, not weeks.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Starter Kits Section */}
      <section className="py-20 md:py-32">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              PLUG & PLAY AI STARTER KITS
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Complete solutions ready to deploy. Choose the kit that fits your business needs.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* 5 Licenses Kit */}
            <Card className="border-2 hover:border-primary/50 transition-all duration-300 hover:shadow-xl">
              <CardHeader>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="secondary">Easy and Fast</Badge>
                  <span className="text-3xl font-bold text-primary">5</span>
                </div>
                <CardTitle className="text-2xl">AI Machine + 5 Licenses</CardTitle>
                <CardDescription className="text-base">
                  Perfect for small to medium businesses
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Use cases for your business ready to go</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Lifetime License included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Yearly maintenance fee</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>24/7 technical support</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/products/starter-kit-5" className="w-full">
                  <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                    Get Now
                  </Button>
                </Link>
              </CardFooter>
            </Card>

            {/* 10 Licenses Kit */}
            <Card className="border-2 border-primary hover:border-primary transition-all duration-300 hover:shadow-xl relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
              </div>
              <CardHeader>
                <div className="flex items-center justify-between mb-4">
                  <Badge variant="secondary">Cover More Angles</Badge>
                  <span className="text-3xl font-bold text-primary">10</span>
                </div>
                <CardTitle className="text-2xl">AI Machine + 10 Licenses</CardTitle>
                <CardDescription className="text-base">
                  Ideal for larger facilities and enterprises
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Use cases for your business ready to go</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Lifetime License included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Yearly maintenance fee</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Priority 24/7 technical support</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span>Advanced analytics dashboard</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Link href="/products/starter-kit-10" className="w-full">
                  <Button size="lg" className="w-full bg-primary hover:bg-primary/90">
                    Get Now
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section className="py-20 md:py-32 bg-card/50">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              AI FOR YOUR CAMERAS
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Tailored solutions for every industry. Select your sector to see how Cortex41 can transform your operations.
            </p>
          </div>

          <Tabs value={activeUseCase} onValueChange={setActiveUseCase} className="max-w-6xl mx-auto">
            <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full mb-8 h-auto">
              {Object.entries(useCases).map(([key, useCase]) => {
                const Icon = useCase.icon;
                return (
                  <TabsTrigger key={key} value={key} className="flex flex-col items-center gap-2 py-4">
                    <Icon className="h-5 w-5" />
                    <span className="text-xs md:text-sm">{useCase.title}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {Object.entries(useCases).map(([key, useCase]) => (
              <TabsContent key={key} value={key} className="mt-0">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <UseCaseIcon className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="text-3xl font-bold">{useCase.title}</h3>
                    </div>
                    
                    <p className="text-lg text-muted-foreground leading-relaxed">
                      {useCase.description}
                    </p>

                    <div className="bg-card rounded-lg p-6 border border-border">
                      <h4 className="text-xl font-semibold mb-4 text-primary">Key Use Cases</h4>
                      <ul className="space-y-2">
                        {useCase.features.map((feature, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <ArrowRight className="h-4 w-4 text-primary flex-shrink-0" />
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link href={`/use-cases/${key}`}>
                      <Button size="lg" variant="default" className="w-full md:w-auto">
                        Learn More
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                  </div>

                  <div className="space-y-4">
                    <Card className="bg-secondary/10 border-secondary/20">
                      <CardHeader>
                        <CardTitle className="text-secondary">Improve Productivity</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {useCase.benefits.productivity.map((benefit, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-secondary">-</span>
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </CardContent>
                    </Card>

                    <Card className="bg-destructive/10 border-destructive/20">
                      <CardHeader>
                        <CardTitle className="text-destructive">Lower Costs</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        {useCase.benefits.costs.map((benefit, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-destructive">-</span>
                            <span>{benefit}</span>
                          </div>
                        ))}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </section>

      {/* Custom Scenario CTA */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              More Cameras? Custom Scenario?
            </h2>
            <p className="text-xl text-muted-foreground mb-4">
              With 80+ capabilities, our Industrial Solutions require a dedicated approach for each case.
            </p>
            <p className="text-lg text-muted-foreground mb-12">
              Book a session with us to discuss your needs. Online, come to our office, or invite us over.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle>Online Meeting</CardTitle>
                  <CardDescription>Curious to know more?</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Link href="/contact?type=online" className="w-full">
                    <Button variant="outline" className="w-full">
                      Book Now
                    </Button>
                  </Link>
                </CardFooter>
              </Card>

              <Card className="hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle>Visit Our Office</CardTitle>
                  <CardDescription>Meet the team, see the sights</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Link href="/contact?type=office-visit" className="w-full">
                    <Button variant="outline" className="w-full">
                      Book Now
                    </Button>
                  </Link>
                </CardFooter>
              </Card>

              <Card className="hover:shadow-xl transition-shadow">
                <CardHeader>
                  <CardTitle>Site Visit</CardTitle>
                  <CardDescription>Let us pay you a visit</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Link href="/contact?type=site-visit" className="w-full">
                    <Button variant="outline" className="w-full">
                      Book Now
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

