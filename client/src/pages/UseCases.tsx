import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Store, Hospital, Building2, Lock, CheckCircle2, TrendingUp, DollarSign } from "lucide-react";
import VideoPlayer from "@/components/VideoPlayer";

export default function UseCases() {
  const useCases = [
    {
      id: "retail",
      icon: Store,
      title: "Retail Analytics",
      tagline: "Turn Foot Traffic Into Revenue",
      description: "Transform your retail space with AI-powered customer analytics, queue management, and theft prevention. Understand customer behavior patterns and optimize store layouts for maximum conversion.",
      videoUrl: "https://video.wixstatic.com/video/11062b_407e13c69b8041af88725714590d991a/720p/mp4/file.mp4",
      features: [
        "Customer counting & heat mapping",
        "Queue management with real-time alerts",
        "Theft & suspicious behavior detection",
        "Conversion rate tracking",
        "Dwell time analysis",
        "Product engagement metrics"
      ],
      benefits: [
        { label: "Increase sales", value: "15-25%" },
        { label: "Reduce shrinkage", value: "Up to 50%" },
        { label: "Improve customer satisfaction", value: "30-40%" }
      ],
      roi: "Average ROI: 6 months",
      savings: "$50K-150K/year",
      color: "from-blue-500 to-cyan-500",
      caseStudy: {
        title: "Retail Chain Success Story",
        result: "25% increase in sales across 5 locations",
        details: "By optimizing staff allocation based on foot traffic patterns and reducing queue times, this retail chain saw significant improvements in customer satisfaction and conversion rates."
      }
    },
    {
      id: "clinic",
      icon: Hospital,
      title: "Clinic Management",
      tagline: "Optimize Patient Flow & Safety",
      description: "Streamline clinic operations with AI-powered patient tracking, waiting room management, and compliance monitoring. Enhance patient experience while ensuring safety protocols are followed.",
      videoUrl: "https://video.wixstatic.com/video/55cfc3_9867aad8b36b4049a3f29c43de9ac9d7/720p/mp4/file.mp4",
      features: [
        "Patient flow optimization",
        "Waiting room occupancy tracking",
        "Staff allocation insights",
        "Hygiene compliance monitoring (PPE detection)",
        "Emergency response alerts",
        "Appointment adherence tracking"
      ],
      benefits: [
        { label: "Reduce wait times", value: "30-40%" },
        { label: "Improve patient satisfaction", value: "40-50%" },
        { label: "Enhance compliance", value: "95%+" }
      ],
      roi: "Average ROI: 8 months",
      savings: "$30K-100K/year",
      color: "from-green-500 to-emerald-500",
      caseStudy: {
        title: "Medical Clinic Transformation",
        result: "40% reduction in patient wait times",
        details: "AI-powered queue management and staff allocation helped this clinic serve more patients while improving satisfaction scores significantly."
      }
    },
    {
      id: "workplace",
      icon: Building2,
      title: "Workplace Analytics",
      tagline: "Maximize Productivity & Accountability",
      description: "AI-powered attendance tracking, productivity monitoring, and workspace optimization. Eliminate time theft, reduce overtime claims, and gain insights into workspace utilization.",
      videoUrl: "https://video.wixstatic.com/video/55cfc3_50d09c89d5894dc1bece1e46c4211f4a/360p/mp4/file.mp4",
      features: [
        "Facial recognition attendance (no buddy punching)",
        "Productivity insights & idle time detection",
        "Meeting room utilization tracking",
        "Automated timesheet generation",
        "Overtime verification",
        "Workspace occupancy analytics"
      ],
      benefits: [
        { label: "Reduce overtime claims", value: "30-40%" },
        { label: "Eliminate time theft", value: "100%" },
        { label: "Save admin time", value: "15+ hrs/week" }
      ],
      roi: "Average ROI: 4 months",
      savings: "$100K-300K/year",
      color: "from-purple-500 to-pink-500",
      caseStudy: {
        title: "Manufacturing Company Success",
        result: "$200K+ annual savings from reduced overtime",
        details: "Facial recognition attendance eliminated buddy punching and provided accurate overtime tracking, resulting in 40% reduction in overtime claims."
      }
    },
    {
      id: "access",
      icon: Lock,
      title: "Access Management",
      tagline: "Secure Your Premises 24/7",
      description: "Advanced access control with facial recognition, unauthorized entry detection, and real-time security alerts. Enhance security while streamlining authorized access.",
      videoUrl: "https://video.wixstatic.com/video/11062b_4275536deb4746ff8061950373e53ab0/720p/mp4/file.mp4",
      features: [
        "Facial recognition access control",
        "Unauthorized entry detection & alerts",
        "Visitor management system",
        "Time-based access rules",
        "Security incident logging",
        "Multi-location access coordination"
      ],
      benefits: [
        { label: "Reduce security incidents", value: "60%+" },
        { label: "Eliminate lost key cards", value: "100%" },
        { label: "Improve response time", value: "Real-time" }
      ],
      roi: "Average ROI: 10 months",
      savings: "$20K-80K/year",
      color: "from-orange-500 to-red-500",
      caseStudy: {
        title: "Corporate Office Security",
        result: "60% reduction in security incidents",
        details: "Facial recognition access control and real-time alerts helped this corporate office enhance security while providing seamless access for authorized personnel."
      }
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-background via-card to-background py-16 md:py-24">
        <div className="container">
          <div className="text-center max-w-4xl mx-auto">
            <Badge variant="secondary" className="mb-4">AI Solutions for SMEs</Badge>
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Purpose-Built AI For Your Business
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Explore our specialized AI modules designed for small and medium businesses. 
              Each solution delivers measurable ROI and deploys in hours, not weeks.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/contact?type=demo">
                <Button size="lg" className="bg-primary hover:bg-primary/90">
                  Book a Free Demo
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link href="/products">
                <Button size="lg" variant="outline">
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Use Cases Grid */}
      {useCases.map((useCase, index) => {
        const Icon = useCase.icon;
        const isEven = index % 2 === 0;
        
        return (
          <section 
            key={useCase.id} 
            className={`py-20 md:py-32 ${isEven ? 'bg-background' : 'bg-card/30'}`}
          >
            <div className="container">
              <div className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${!isEven ? 'lg:grid-flow-dense' : ''}`}>
                {/* Video Section */}
                <div className={!isEven ? 'lg:col-start-2' : ''}>
                  <VideoPlayer
                    videoUrl={useCase.videoUrl}
                    title={`${useCase.title} Demo`}
                    className="aspect-video shadow-2xl"
                    loop
                    muted
                  />
                </div>

                {/* Content Section */}
                <div className={!isEven ? 'lg:col-start-1 lg:row-start-1' : ''}>
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${useCase.color} flex items-center justify-center mb-6`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  
                  <Badge variant="outline" className="mb-4">{useCase.id.toUpperCase()}</Badge>
                  <h2 className="text-3xl md:text-5xl font-bold mb-4">{useCase.title}</h2>
                  <p className="text-xl text-primary font-semibold mb-6">{useCase.tagline}</p>
                  <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                    {useCase.description}
                  </p>

                  {/* ROI Metrics */}
                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <Card className="bg-secondary/10 border-secondary/20">
                      <CardContent className="pt-6">
                        <TrendingUp className="h-8 w-8 text-secondary mb-2" />
                        <div className="text-2xl font-bold text-secondary mb-1">{useCase.roi.split(': ')[1]}</div>
                        <div className="text-sm text-muted-foreground">Average ROI</div>
                      </CardContent>
                    </Card>
                    <Card className="bg-primary/10 border-primary/20">
                      <CardContent className="pt-6">
                        <DollarSign className="h-8 w-8 text-primary mb-2" />
                        <div className="text-2xl font-bold text-primary mb-1">{useCase.savings.split('/')[0]}</div>
                        <div className="text-sm text-muted-foreground">Annual Savings</div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Key Features */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4">Key Features</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {useCase.features.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Benefits */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold mb-4">Proven Results</h3>
                    <div className="space-y-3">
                      {useCase.benefits.map((benefit, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-card border border-border rounded-lg p-3">
                          <span className="text-sm font-medium">{benefit.label}</span>
                          <Badge variant="secondary" className="text-base">{benefit.value}</Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Link href={`/contact?type=demo&module=${useCase.id}`}>
                      <Button size="lg" className="w-full sm:w-auto bg-primary hover:bg-primary/90">
                        Book a Demo
                        <ArrowRight className="ml-2 h-5 w-5" />
                      </Button>
                    </Link>
                    <Link href="/products">
                      <Button size="lg" variant="outline" className="w-full sm:w-auto">
                        View Pricing
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Case Study Card */}
              <Card className="mt-12 bg-gradient-to-br from-card to-card/50 border-2">
                <CardHeader>
                  <Badge variant="secondary" className="w-fit mb-2">Case Study</Badge>
                  <CardTitle className="text-2xl">{useCase.caseStudy.title}</CardTitle>
                  <CardDescription className="text-lg font-semibold text-primary">
                    {useCase.caseStudy.result}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{useCase.caseStudy.details}</p>
                </CardContent>
              </Card>
            </div>
          </section>
        );
      })}

      {/* Final CTA */}
      <section className="py-20 md:py-32 bg-gradient-to-br from-primary/10 via-background to-secondary/10">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to See It in Action?
            </h2>
            <p className="text-xl text-muted-foreground mb-8">
              Book a free demo and see how Cortex41 can transform your business operations.
              No commitment, no credit card required.
            </p>
            <Link href="/contact?type=demo">
              <Button size="lg" className="text-lg px-12 bg-primary hover:bg-primary/90">
                Book Your Free Demo Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

