import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft,
  Calendar,
  Clock,
  User,
  Share2,
  Bookmark,
  Tag
} from "lucide-react";
import { Link, useParams } from "wouter";

// Mock blog post data
const blogPost = {
  id: 1,
  title: "How AI is Transforming Retail: 5 Use Cases You Need to Know",
  author: "Sarah Chen",
  authorRole: "CEO & Co-Founder",
  date: "2024-03-15",
  readTime: "5 min read",
  category: "Retail",
  tags: ["Retail", "AI", "Customer Analytics", "ROI"],
  image: "🛍️",
  content: `
    <h2>Introduction</h2>
    <p>The retail industry is undergoing a massive transformation, driven by artificial intelligence and computer vision technology. Small and medium-sized businesses that once thought AI was out of reach are now leveraging these tools to compete with larger enterprises.</p>
    
    <p>In this article, we'll explore five practical use cases where AI is making a real difference in retail operations, backed by real-world data and measurable ROI.</p>

    <h2>1. Customer Counting & Traffic Analysis</h2>
    <p>Understanding foot traffic patterns is crucial for retail success. AI-powered customer counting goes far beyond simple headcounts:</p>
    <ul>
      <li><strong>Peak hour identification:</strong> Know exactly when your store is busiest</li>
      <li><strong>Conversion rate tracking:</strong> Measure how many visitors become customers</li>
      <li><strong>Zone analytics:</strong> See which areas of your store attract the most attention</li>
    </ul>
    
    <p><strong>Real Impact:</strong> One retail chain saw a 15% increase in sales after optimizing staff schedules based on traffic data.</p>

    <h2>2. Queue Management</h2>
    <p>Long queues are a major source of customer frustration and lost sales. AI can:</p>
    <ul>
      <li>Detect queue length in real-time</li>
      <li>Send alerts when queues exceed thresholds</li>
      <li>Predict wait times</li>
      <li>Optimize checkout staffing</li>
    </ul>

    <p><strong>Real Impact:</strong> Average wait time reduced by 50%, customer satisfaction scores improved by 30%.</p>

    <h2>3. Heat Mapping & Customer Journey</h2>
    <p>See your store through your customers' eyes. Heat mapping reveals:</p>
    <ul>
      <li>High-traffic vs. low-traffic zones</li>
      <li>Product engagement patterns</li>
      <li>Optimal product placement opportunities</li>
      <li>Store layout effectiveness</li>
    </ul>

    <h2>4. Theft & Loss Prevention</h2>
    <p>Shrinkage costs retailers billions annually. AI-powered surveillance can:</p>
    <ul>
      <li>Detect suspicious behavior patterns</li>
      <li>Alert staff to potential theft</li>
      <li>Monitor high-risk areas</li>
      <li>Provide evidence for investigations</li>
    </ul>

    <p><strong>Real Impact:</strong> Retailers report 40-60% reduction in shrinkage after implementing AI surveillance.</p>

    <h2>5. Staff Performance & Compliance</h2>
    <p>Ensure your team is delivering excellent service:</p>
    <ul>
      <li>Monitor customer service interactions</li>
      <li>Track staff presence in key areas</li>
      <li>Ensure safety compliance</li>
      <li>Identify training opportunities</li>
    </ul>

    <h2>Getting Started</h2>
    <p>The good news? You don't need to implement all five use cases at once. Most successful retailers start with one or two pain points and expand from there.</p>

    <p>With modern plug-and-play AI solutions like Cortex41, deployment takes hours, not months. You can start seeing ROI within weeks, with most businesses achieving full payback in 4-6 months.</p>

    <h2>Conclusion</h2>
    <p>AI is no longer a luxury reserved for large enterprises. Small and medium retailers can now access the same powerful tools, often with better ROI due to their ability to implement changes quickly.</p>

    <p>The question isn't whether to adopt AI—it's when. And for most retailers, that answer is: now.</p>
  `
};

const relatedPosts = [
  {
    id: 2,
    title: "The Complete Guide to Workplace Attendance Automation",
    category: "Workplace",
    image: "🏢"
  },
  {
    id: 3,
    title: "ROI of AI in Healthcare: A Clinic Manager's Perspective",
    category: "Healthcare",
    image: "🏥"
  },
  {
    id: 4,
    title: "Security vs Privacy: How to Balance Both with AI Surveillance",
    category: "Security",
    image: "🔒"
  }
];

export default function BlogPost() {
  const params = useParams();
  const postId = params.id;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <section className="py-8 border-b">
        <div className="container mx-auto px-4">
          <Link href="/blog">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 w-4 h-4" />
              Back to Blog
            </Button>
          </Link>
        </div>
      </section>

      {/* Article */}
      <article className="py-12 container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {/* Article Header */}
          <div className="mb-12">
            <Badge className="mb-4">{blogPost.category}</Badge>
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              {blogPost.title}
            </h1>

            {/* Meta Info */}
            <div className="flex flex-wrap items-center gap-6 text-muted-foreground mb-8">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5" />
                <div>
                  <div className="font-medium text-foreground">{blogPost.author}</div>
                  <div className="text-sm">{blogPost.authorRole}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>{new Date(blogPost.date).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>{blogPost.readTime}</span>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-8">
              {blogPost.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  <Tag className="w-3 h-3 mr-1" />
                  {tag}
                </Badge>
              ))}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm">
                <Bookmark className="w-4 h-4 mr-2" />
                Save
              </Button>
            </div>
          </div>

          {/* Article Content */}
          <div 
            className="prose prose-lg max-w-none
              prose-headings:font-bold prose-headings:text-foreground
              prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6
              prose-h3:text-2xl prose-h3:mt-8 prose-h3:mb-4
              prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:mb-6
              prose-ul:my-6 prose-ul:space-y-2
              prose-li:text-muted-foreground
              prose-strong:text-foreground prose-strong:font-semibold"
            dangerouslySetInnerHTML={{ __html: blogPost.content }}
          />

          {/* CTA */}
          <Card className="mt-12 border-2 bg-gradient-to-br from-primary/5 to-secondary/5">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-4">
                Ready to Transform Your Retail Operations?
              </h3>
              <p className="text-muted-foreground mb-6">
                See how Cortex41 can help you implement these AI solutions in your business
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/products">
                  <Button size="lg" className="bg-gradient-to-r from-primary to-secondary">
                    View Solutions
                  </Button>
                </Link>
                <Link href="/contact">
                  <Button size="lg" variant="outline">
                    Book a Demo
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </article>

      {/* Related Posts */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">Related Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {relatedPosts.map((post) => (
              <Link key={post.id} href={`/blog/${post.id}`}>
                <Card className="h-full border-2 hover:border-primary/50 transition-all hover:shadow-lg cursor-pointer group">
                  <CardContent className="pt-6">
                    <div className="text-5xl mb-4 group-hover:scale-110 transition-transform">
                      {post.image}
                    </div>
                    <Badge className="mb-3">{post.category}</Badge>
                    <h3 className="text-lg font-semibold group-hover:text-primary transition-colors">
                      {post.title}
                    </h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

