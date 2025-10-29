import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import OrbBackground from "@/components/OrbBackground";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { TiltCard } from "@/components/TiltCard";
import { 
  ArrowRight, 
  Sparkles,
  Zap,
  Brain,
  Eye,
  TrendingUp,
  Shield,
  Users,
  ShoppingCart,
  Activity,
  Play,
} from "lucide-react";
import { Link } from "wouter";
import { motion, useScroll, useTransform } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { useRef } from "react";

const aiModules = [
  {
    id: "workplace",
    title: "Workplace Analytics",
    tagline: "Real-Time Attendance Intelligence",
    icon: Users,
    gradient: "from-purple-500 via-pink-500 to-rose-500",
    videoUrl: "https://video.wixstatic.com/video/55cfc3_50d09c89d5894dc1bece1e46c4211f4a/360p/mp4/file.mp4",
    stats: { value: "40%", label: "Reduced Overtime" },
  },
  {
    id: "clinic",
    title: "Clinic Management",
    tagline: "AI-Powered Safety Compliance",
    icon: Activity,
    gradient: "from-cyan-500 via-blue-500 to-indigo-500",
    videoUrl: "https://video.wixstatic.com/video/55cfc3_9867aad8b36b4049a3f29c43de9ac9d7/720p/mp4/file.mp4",
    stats: { value: "99%", label: "Compliance Rate" },
  },
  {
    id: "access",
    title: "Access Management",
    tagline: "Zero-Touch Security System",
    icon: Shield,
    gradient: "from-green-500 via-emerald-500 to-teal-500",
    videoUrl: "https://video.wixstatic.com/video/11062b_4275536deb4746ff8061950373e53ab0/720p/mp4/file.mp4",
    stats: { value: "24/7", label: "Autonomous Monitoring" },
  },
  {
    id: "retail",
    title: "Retail Analytics",
    tagline: "Predictive Customer Intelligence",
    icon: ShoppingCart,
    gradient: "from-orange-500 via-red-500 to-pink-500",
    videoUrl: "https://video.wixstatic.com/video/11062b_407e13c69b8041af88725714590d991a/720p/mp4/file.mp4",
    stats: { value: "25%", label: "Sales Increase" },
  },
];

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  const [heroRef, heroInView] = useInView({ triggerOnce: true, threshold: 0.1 });
  const [statsRef, statsInView] = useInView({ triggerOnce: true, threshold: 0.3 });

  return (
    <div ref={containerRef} className="min-h-screen bg-background overflow-hidden">
      {/* Animated Orb Background */}
      <div className="fixed inset-0 z-0">
        <OrbBackground className="opacity-60" />
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center">
        {/* Animated Gradient Orbs */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/4 -left-1/4 w-96 h-96 bg-primary/30 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-secondary/30 rounded-full blur-3xl"
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.5, 0.3, 0.5],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-accent/20 rounded-full blur-3xl"
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.2, 0.4, 0.2],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <motion.div
          ref={heroRef}
          style={{ opacity, scale }}
          className="relative z-10 container mx-auto px-4 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.5 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ 
              duration: 0.8, 
              type: "spring",
              bounce: 0.5
            }}
            className="inline-block mb-8"
          >
            <Badge className="px-6 py-2 text-sm bg-gradient-to-r from-primary/20 to-secondary/20 border-primary/30 backdrop-blur-sm relative overflow-hidden group">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                animate={{
                  x: ["-100%", "200%"],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
              <motion.div
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="inline-block"
              >
                <Sparkles className="w-4 h-4 mr-2 inline" />
              </motion.div>
              <span className="relative z-10">Next-Generation Computer Vision AI</span>
            </Badge>
          </motion.div>

          <motion.h1
            className="text-6xl md:text-8xl lg:text-9xl font-bold mb-8 leading-none"
          >
            <motion.span 
              className="block relative"
              initial={{ opacity: 0, x: -50, rotateX: 90 }}
              animate={{ opacity: 1, x: 0, rotateX: 0 }}
              transition={{ duration: 0.8, delay: 0.2, type: "spring" }}
            >
              Transform
            </motion.span>
            <div className="block relative overflow-hidden">
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{
                  x: ["-100%", "200%"],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  repeatDelay: 1,
                }}
              />
              {["Vision", "Into", "Value"].map((word, i) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 50, scale: 0.5 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ 
                    duration: 0.6, 
                    delay: 0.4 + (i * 0.15),
                    type: "spring",
                    bounce: 0.4
                  }}
                  className="inline-block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent relative"
                  style={{
                    backgroundSize: "200% 200%",
                    animation: "gradient-shift 4s ease infinite",
                  }}
                >
                  {word}{i < 2 && " "}
                </motion.span>
              ))}
            </div>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-12"
          >
            Deploy enterprise-grade AI analytics to your existing CCTV infrastructure.
            <span className="block mt-2 text-foreground font-semibold">
              See measurable ROI in 4-6 months. Zero hardware investment.
            </span>
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16"
          >
            <Link href="/contact">
              <Button 
                size="lg" 
                className="group relative overflow-hidden bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-lg px-10 py-7 rounded-full"
              >
                <span className="relative z-10 flex items-center">
                  <Play className="w-5 h-5 mr-2" />
                  Watch Live Demo
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-secondary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
              </Button>
            </Link>
            <Link href="/use-cases">
              <Button 
                size="lg" 
                variant="outline" 
                className="glass border-2 border-primary/30 hover:border-primary/60 text-lg px-10 py-7 rounded-full backdrop-blur-md"
              >
                Explore Solutions
                <Brain className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground"
          >
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              <span>Deploy in Hours</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-secondary" />
              <span>Enterprise Security</span>
            </div>
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-accent" />
              <span>4-6 Month ROI</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2"
          >
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-6 h-10 border-2 border-primary/50 rounded-full flex items-start justify-center p-2"
            >
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-1.5 h-1.5 bg-primary rounded-full"
              />
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="relative py-32 bg-gradient-to-b from-background to-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={statsInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <Badge variant="outline" className="mb-4 border-primary/30">
              <Eye className="w-4 h-4 mr-2" />
              Real-Time Intelligence
            </Badge>
            <h2 className="text-5xl md:text-7xl font-bold mb-6">
              Proven{" "}
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                Performance
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join hundreds of SMEs across UAE & Europe leveraging AI-powered insights
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {[
              { value: 40, suffix: "%", label: "Reduced Overtime Claims", sublabel: "Workplace Analytics", color: "from-purple-500 to-pink-500" },
              { value: 25, suffix: "%", label: "Increased Sales", sublabel: "Retail Analytics", color: "from-cyan-500 to-blue-500" },
              { value: 4, suffix: " Mo", label: "Average ROI", sublabel: "Across All Modules", color: "from-green-500 to-emerald-500" },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={statsInView ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.6, delay: idx * 0.2 }}
              >
                <TiltCard>
                  <Card className="glass-card p-8 text-center border-2 border-primary/10 hover:border-primary/30 transition-all">
                    <div className={`text-6xl md:text-7xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent mb-4`}>
                      <AnimatedCounter end={stat.value} suffix={stat.suffix} />
                    </div>
                    <div className="text-lg font-semibold mb-2">{stat.label}</div>
                    <div className="text-sm text-muted-foreground">{stat.sublabel}</div>
                    
                    <div className="mt-6 h-2 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={statsInView ? { width: `${(stat.value / (stat.suffix === '%' ? 100 : 12)) * 100}%` } : {}}
                        transition={{ duration: 1.5, delay: idx * 0.2 + 0.5 }}
                        className={`h-full bg-gradient-to-r ${stat.color}`}
                      />
                    </div>
                  </Card>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Modules */}
      <section className="relative py-32">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-center mb-20"
          >
            <Badge variant="outline" className="mb-4 border-secondary/30">
              <Brain className="w-4 h-4 mr-2" />
              AI-Powered Solutions
            </Badge>
            <h2 className="text-5xl md:text-7xl font-bold mb-6">
              Choose Your{" "}
              <span className="bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
                Intelligence Layer
              </span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Purpose-built AI modules that transform your existing cameras into intelligent business systems
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aiModules.map((module, idx) => {
              const Icon = module.icon;
              return (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.1 }}
                >
                  <TiltCard>
                    <Link href="/use-cases">
                      <Card className="group relative overflow-hidden aspect-[3/4] cursor-pointer border-2 border-transparent hover:border-primary/50 transition-all">
                        <video
                          className="absolute inset-0 w-full h-full object-cover"
                          autoPlay
                          loop
                          muted
                          playsInline
                        >
                          <source src={module.videoUrl} type="video/mp4" />
                        </video>
                        
                        <div className={`absolute inset-0 bg-gradient-to-t ${module.gradient} opacity-60 mix-blend-multiply`} />
                        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                        
                        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        
                        <div className="relative h-full flex flex-col justify-between p-6">
                          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${module.gradient} flex items-center justify-center shadow-2xl`}>
                            <Icon className="w-7 h-7 text-white" />
                          </div>
                          
                          <div>
                            <h3 className="text-white font-bold text-2xl mb-2">{module.title}</h3>
                            <p className="text-white/90 text-sm mb-4">{module.tagline}</p>
                            
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
                              <TrendingUp className="w-4 h-4 text-white" />
                              <span className="text-white font-bold text-sm">{module.stats.value}</span>
                              <span className="text-white/80 text-xs">{module.stats.label}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="w-20 h-20 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center">
                            <ArrowRight className="w-10 h-10 text-primary" />
                          </div>
                        </div>

                        <motion.div
                          className="absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-white to-transparent opacity-50"
                          animate={{ y: [0, 400, 0] }}
                          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        />
                      </Card>
                    </Link>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative py-32 bg-gradient-to-b from-muted/30 to-background">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            <h2 className="text-5xl md:text-7xl font-bold leading-tight">
              Ready to Deploy{" "}
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                AI Intelligence?
              </span>
            </h2>
            
            <p className="text-2xl text-muted-foreground">
              Book a 30-minute live demo. See your cameras transformed in real-time.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link href="/contact">
                <Button 
                  size="lg" 
                  className="group bg-gradient-to-r from-primary to-secondary hover:opacity-90 text-xl px-12 py-8 rounded-full"
                >
                  <Play className="w-6 h-6 mr-3" />
                  Schedule Live Demo
                  <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap justify-center gap-8 text-sm text-muted-foreground pt-8">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                <span>Custom ROI analysis included</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                <span>Live Q&A with AI experts</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

