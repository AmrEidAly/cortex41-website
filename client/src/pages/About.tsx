import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import SquaresBackground from "@/components/SquaresBackground";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  Eye,
  Target,
  Heart,
  Zap,
  Users,
  TrendingUp,
  Award,
  Globe,
  Shield
} from "lucide-react";
import { Link } from "wouter";

const values = [
  {
    icon: Eye,
    title: "Innovation First",
    description: "We push the boundaries of computer vision AI to deliver cutting-edge solutions that actually work for SMEs."
  },
  {
    icon: Heart,
    title: "Customer Success",
    description: "Your success is our success. We're committed to delivering measurable ROI and exceptional support."
  },
  {
    icon: Zap,
    title: "Simplicity",
    description: "Enterprise-grade AI shouldn't be complex. We make powerful technology accessible and easy to deploy."
  },
  {
    icon: Shield,
    title: "Security & Privacy",
    description: "Your data stays yours. Bank-grade encryption and on-premise processing ensure complete privacy."
  }
];

const stats = [
  { value: "500+", label: "Businesses Served" },
  { value: "98%", label: "Customer Satisfaction" },
  { value: "4-6", label: "Months to ROI" },
  { value: "24/7", label: "Support Available" }
];

const team = [
  {
    name: "Dr. Sarah Chen",
    role: "CEO & Co-Founder",
    bio: "PhD in Computer Vision from MIT. 15+ years in AI research and development.",
    image: "👩‍💼"
  },
  {
    name: "Michael Rodriguez",
    role: "CTO & Co-Founder",
    bio: "Former Google AI Engineer. Expert in edge computing and real-time video analytics.",
    image: "👨‍💻"
  },
  {
    name: "Emily Watson",
    role: "Head of Customer Success",
    bio: "10+ years in enterprise software. Passionate about helping SMEs leverage AI.",
    image: "👩‍💼"
  },
  {
    name: "David Kim",
    role: "Lead AI Engineer",
    bio: "Stanford CS grad. Specializes in deep learning and computer vision algorithms.",
    image: "👨‍🔬"
  }
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
        <SquaresBackground onClick={() => {}} />
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="mb-6 px-6 py-2 text-sm bg-gradient-to-r from-primary/20 to-secondary/20 border-primary/30">
              <Globe className="w-4 h-4 mr-2" />
              About Cortex41
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Making AI
              <span className="block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Accessible to All
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto">
              We believe every business deserves access to enterprise-grade AI, 
              regardless of size or technical expertise.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Badge className="mb-4">Our Mission</Badge>
            <h2 className="text-4xl font-bold mb-6">
              Democratizing Computer Vision AI
            </h2>
            <p className="text-lg text-muted-foreground mb-6">
              Founded in 2020, Cortex41 was born from a simple observation: while large enterprises 
              were leveraging AI to transform their operations, small and medium businesses were 
              left behind due to complexity and cost.
            </p>
            <p className="text-lg text-muted-foreground mb-6">
              We set out to change that. Our plug-and-play AI solutions bring enterprise-grade 
              computer vision to SMEs, with deployment measured in hours, not months, and ROI 
              visible in weeks, not years.
            </p>
            <Link href="/products">
              <Button size="lg" className="bg-gradient-to-r from-primary to-secondary">
                Explore Our Solutions
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card className="relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20" />
              <CardContent className="relative p-8">
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center flex-shrink-0">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Our Vision</h3>
                      <p className="text-muted-foreground">
                        A world where every business, regardless of size, can leverage AI to 
                        optimize operations, enhance security, and drive growth.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center flex-shrink-0">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-2">Our Promise</h3>
                      <p className="text-muted-foreground">
                        Simple deployment, measurable results, and exceptional support. 
                        We succeed only when you succeed.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-sm md:text-base text-muted-foreground">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge className="mb-4">Our Values</Badge>
          <h2 className="text-4xl font-bold mb-4">What Drives Us</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The principles that guide everything we do
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {values.map((value, index) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="h-full border-2 hover:border-primary/50 transition-colors">
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center mb-4">
                    <value.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge className="mb-4">Our Team</Badge>
            <h2 className="text-4xl font-bold mb-4">Meet the Experts</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A team of AI researchers, engineers, and business experts dedicated to your success
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="text-center">
                  <CardContent className="pt-6">
                    <div className="text-6xl mb-4">{member.image}</div>
                    <h3 className="text-xl font-semibold mb-1">{member.name}</h3>
                    <p className="text-sm text-primary font-medium mb-3">{member.role}</p>
                    <p className="text-sm text-muted-foreground">{member.bio}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 container mx-auto px-4">
        <Card className="relative overflow-hidden border-2">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10" />
          <div className="relative p-12 text-center space-y-6">
            <h2 className="text-4xl font-bold">
              Join Hundreds of SMEs Already Using Cortex41
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              See how our AI solutions can transform your business operations
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link href="/products">
                <Button size="lg" className="bg-gradient-to-r from-primary to-secondary">
                  Get Started
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline">
                  Contact Us
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}

