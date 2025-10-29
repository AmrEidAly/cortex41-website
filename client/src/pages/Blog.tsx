import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import SquaresBackground from "@/components/SquaresBackground";
import { motion } from "framer-motion";
import { 
  ArrowRight, 
  BookOpen,
  Calendar,
  Clock,
  Search,
  Tag,
  User
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";

// Mock blog posts data
const blogPosts = [
  {
    id: 1,
    title: "How AI is Transforming Retail: 5 Use Cases You Need to Know",
    excerpt: "Discover how computer vision AI is revolutionizing the retail industry, from customer analytics to theft prevention.",
    author: "Sarah Chen",
    date: "2024-03-15",
    readTime: "5 min read",
    category: "Retail",
    image: "🛍️",
    tags: ["Retail", "AI", "Customer Analytics"]
  },
  {
    id: 2,
    title: "The Complete Guide to Workplace Attendance Automation",
    excerpt: "Learn how facial recognition technology eliminates buddy punching and reduces overtime fraud by 40%.",
    author: "Michael Rodriguez",
    date: "2024-03-10",
    readTime: "7 min read",
    category: "Workplace",
    image: "🏢",
    tags: ["Workplace", "Attendance", "Automation"]
  },
  {
    id: 3,
    title: "ROI of AI in Healthcare: A Clinic Manager's Perspective",
    excerpt: "Real-world case study showing how one clinic reduced wait times by 40% and improved patient satisfaction.",
    author: "Dr. Emily Watson",
    date: "2024-03-05",
    readTime: "6 min read",
    category: "Healthcare",
    image: "🏥",
    tags: ["Healthcare", "ROI", "Case Study"]
  },
  {
    id: 4,
    title: "Security vs Privacy: How to Balance Both with AI Surveillance",
    excerpt: "Understanding the ethical considerations and best practices for implementing AI-powered security systems.",
    author: "David Kim",
    date: "2024-02-28",
    readTime: "8 min read",
    category: "Security",
    image: "🔒",
    tags: ["Security", "Privacy", "Ethics"]
  },
  {
    id: 5,
    title: "5 Common Mistakes When Deploying Computer Vision AI",
    excerpt: "Avoid these pitfalls when implementing AI solutions in your business for a smoother deployment.",
    author: "Sarah Chen",
    date: "2024-02-20",
    readTime: "5 min read",
    category: "Best Practices",
    image: "⚡",
    tags: ["Best Practices", "Deployment", "Tips"]
  },
  {
    id: 6,
    title: "The Future of Smart Buildings: AI-Powered Access Control",
    excerpt: "Explore how facial recognition is replacing traditional key cards and making buildings smarter and safer.",
    author: "Michael Rodriguez",
    date: "2024-02-15",
    readTime: "6 min read",
    category: "Access Control",
    image: "🏗️",
    tags: ["Access Control", "Smart Buildings", "Future Tech"]
  }
];

const categories = ["All", "Retail", "Workplace", "Healthcare", "Security", "Best Practices"];

export default function Blog() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPosts = blogPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || post.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden">
        <SquaresBackground onClick={() => {}} />
        
        <div className="relative z-10 container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="mb-6 px-6 py-2 text-sm bg-gradient-to-r from-primary/20 to-secondary/20 border-primary/30">
              <BookOpen className="w-4 h-4 mr-2" />
              Insights & Resources
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Cortex41
              <span className="block bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Blog
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Expert insights on AI, computer vision, and business automation
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Search articles..."
                  className="pl-12 h-12 text-lg"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-8 border-b">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => (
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

      {/* Blog Posts Grid */}
      <section className="py-20 container mx-auto px-4">
        {filteredPosts.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-2xl font-semibold mb-2">No articles found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link href={`/blog/${post.id}`}>
                  <Card className="h-full border-2 hover:border-primary/50 transition-all hover:shadow-lg cursor-pointer group">
                    <CardHeader>
                      <div className="text-6xl mb-4 group-hover:scale-110 transition-transform">
                        {post.image}
                      </div>
                      <Badge className="w-fit mb-2">{post.category}</Badge>
                      <CardTitle className="text-xl group-hover:text-primary transition-colors">
                        {post.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {post.excerpt}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.tags.map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            <Tag className="w-3 h-3 mr-1" />
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                    <CardFooter className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          <span>{post.author}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{post.readTime}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(post.date).toLocaleDateString()}</span>
                      </div>
                    </CardFooter>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Newsletter CTA */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <Card className="relative overflow-hidden border-2 max-w-4xl mx-auto">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10" />
            <div className="relative p-12 text-center space-y-6">
              <h2 className="text-4xl font-bold">
                Stay Updated
              </h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Get the latest AI insights and industry trends delivered to your inbox
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="h-12"
                />
                <Button size="lg" className="bg-gradient-to-r from-primary to-secondary">
                  Subscribe
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}

