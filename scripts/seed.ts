import { drizzle } from "drizzle-orm/mysql2";
import { products, useCases, blogPosts } from "../drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

async function seed() {
  console.log("🌱 Seeding database...");

  // Seed Products
  console.log("📦 Creating products...");
  await db.insert(products).values([
    {
      slug: "starter-kit-5",
      name: "AI Machine + 5 Licenses",
      description: "Perfect starter kit for small to medium businesses. Includes AI machine and 5 camera licenses with lifetime access and yearly maintenance. Our plug-and-play solution requires no infrastructure changes and can be deployed in hours.",
      shortDescription: "Complete AI solution for 5 cameras",
      price: 999900,
      compareAtPrice: 1299900,
      licenseCount: 5,
      maintenanceFeeYearly: 149900,
      features: JSON.stringify([
        "AI Machine (Industrial Grade)",
        "5 Camera Licenses",
        "Lifetime Software License",
        "Yearly Maintenance & Updates",
        "24/7 Technical Support",
        "Cloud Dashboard Access",
        "Mobile App Access",
        "Email Alerts & Notifications"
      ]),
      imageUrl: "/api/placeholder/800/600",
      galleryImages: JSON.stringify([]),
      stockQuantity: 50,
      published: true,
      featured: false,
      sortOrder: 1,
    },
    {
      slug: "starter-kit-10",
      name: "AI Machine + 10 Licenses",
      description: "Enterprise-grade solution for larger facilities. Includes AI machine and 10 camera licenses with lifetime access, priority support, and advanced analytics. Perfect for multi-location businesses requiring comprehensive monitoring.",
      shortDescription: "Enterprise AI solution for 10 cameras",
      price: 1799900,
      compareAtPrice: 2299900,
      licenseCount: 10,
      maintenanceFeeYearly: 249900,
      features: JSON.stringify([
        "AI Machine (Industrial Grade)",
        "10 Camera Licenses",
        "Lifetime Software License",
        "Yearly Maintenance & Updates",
        "Priority 24/7 Technical Support",
        "Advanced Analytics Dashboard",
        "Cloud & On-Premise Options",
        "Mobile App Access",
        "Custom Reporting",
        "API Access",
        "Dedicated Account Manager"
      ]),
      imageUrl: "/api/placeholder/800/600",
      galleryImages: JSON.stringify([]),
      stockQuantity: 30,
      published: true,
      featured: true,
      sortOrder: 0,
    },
  ]);

  // Seed Use Cases
  console.log("🏢 Creating use cases...");
  await db.insert(useCases).values([
    {
      slug: "office",
      title: "Office Attendance & Productivity",
      description: "Cortex41 tracks employee attendance with AI-powered facial recognition, eliminating manual logins and enabling precise time-in-office records. Optional internal coverage enables productivity insights like idle time or excessive mobile use.",
      industry: "Office",
      keyFeatures: JSON.stringify([
        "Access control",
        "Attendance tracking",
        "Productivity monitoring",
        "Idle time detection",
        "Phone use tracking",
        "Meeting room occupancy"
      ]),
      benefits: JSON.stringify({
        productivity: ["Optimize workforce management", "Increase accountability", "Reduce time theft"],
        costs: ["Reduce overtime claims", "Lower admin costs", "Eliminate buddy punching"]
      }),
      imageUrl: "/api/placeholder/800/600",
      published: true,
      sortOrder: 1,
    },
    {
      slug: "retail",
      title: "Retail & Mall Analytics",
      description: "Transform your retail space with AI-powered customer analytics, queue management, and theft prevention. Understand customer behavior and optimize store layouts for maximum conversion.",
      industry: "Retail & Malls",
      keyFeatures: JSON.stringify([
        "Customer counting",
        "Queue management",
        "Heat mapping",
        "Theft detection",
        "Dwell time analysis",
        "Conversion tracking"
      ]),
      benefits: JSON.stringify({
        productivity: ["Optimize staff allocation", "Improve customer experience", "Increase sales"],
        costs: ["Reduce shrinkage", "Lower security costs", "Minimize theft losses"]
      }),
      imageUrl: "/api/placeholder/800/600",
      published: true,
      sortOrder: 2,
    },
    {
      slug: "hotels",
      title: "Hotels & Restaurants",
      description: "Enhance guest experience and operational efficiency with AI-powered monitoring. Track occupancy, manage queues, and ensure safety compliance across your hospitality venues.",
      industry: "Hotels & Restaurants",
      keyFeatures: JSON.stringify([
        "Occupancy monitoring",
        "Queue management",
        "Safety compliance",
        "Staff tracking",
        "Guest analytics",
        "Service quality monitoring"
      ]),
      benefits: JSON.stringify({
        productivity: ["Enhance guest satisfaction", "Optimize operations", "Improve service quality"],
        costs: ["Reduce labor costs", "Improve efficiency", "Lower compliance risks"]
      }),
      imageUrl: "/api/placeholder/800/600",
      published: true,
      sortOrder: 3,
    },
    {
      slug: "factories",
      title: "Factories & Industrial",
      description: "With 80+ capabilities, our Industrial Solutions require a dedicated approach for each case. Monitor safety compliance, track productivity, and optimize workflows in real-time.",
      industry: "Factories & Industrial",
      keyFeatures: JSON.stringify([
        "Safety compliance",
        "PPE detection",
        "Productivity tracking",
        "Quality control",
        "Hazard detection",
        "Equipment monitoring"
      ]),
      benefits: JSON.stringify({
        productivity: ["Improve safety", "Increase efficiency", "Enhance quality control"],
        costs: ["Reduce accidents", "Lower insurance costs", "Minimize downtime"]
      }),
      imageUrl: "/api/placeholder/800/600",
      published: true,
      sortOrder: 4,
    },
    {
      slug: "construction",
      title: "Construction Site Safety",
      description: "Ensure site safety and compliance with AI-powered monitoring. Track worker presence, detect safety violations, and monitor equipment usage across your construction sites.",
      industry: "Construction",
      keyFeatures: JSON.stringify([
        "Site safety monitoring",
        "PPE compliance",
        "Worker tracking",
        "Equipment monitoring",
        "Unauthorized access detection",
        "Progress tracking"
      ]),
      benefits: JSON.stringify({
        productivity: ["Enhance site safety", "Improve compliance", "Track progress"],
        costs: ["Reduce accidents", "Lower liability", "Minimize delays"]
      }),
      imageUrl: "/api/placeholder/800/600",
      published: true,
      sortOrder: 5,
    },
  ]);

  // Seed Blog Posts
  console.log("📝 Creating blog posts...");
  await db.insert(blogPosts).values([
    {
      slug: "future-of-ai-in-facility-management",
      title: "The Future of AI in Facility Management",
      excerpt: "Discover how artificial intelligence is revolutionizing facility management and what it means for your business in 2025 and beyond.",
      content: `Artificial intelligence is transforming the way we manage facilities, bringing unprecedented efficiency and insights to operations that were once manual and time-consuming.

## The AI Revolution in Facility Management

The integration of AI into facility management represents a paradigm shift. Traditional methods relied heavily on manual processes, reactive maintenance, and limited data analysis. Today, AI-powered systems can predict equipment failures, optimize energy consumption, and provide real-time insights into facility operations.

## Key Benefits

1. **Predictive Maintenance**: AI algorithms analyze patterns to predict when equipment will fail, allowing for proactive maintenance.
2. **Energy Optimization**: Machine learning models optimize HVAC and lighting systems based on occupancy and usage patterns.
3. **Enhanced Security**: Computer vision systems provide 24/7 monitoring with intelligent threat detection.
4. **Cost Reduction**: Automated processes and predictive insights significantly reduce operational costs.

## The Future is Now

Companies implementing AI-powered facility management solutions are seeing 30-40% reductions in operational costs and significant improvements in efficiency. The technology is no longer experimental—it's essential for competitive advantage.`,
      featuredImageUrl: "/api/placeholder/1200/630",
      authorId: 1,
      category: "AI Technology",
      tags: JSON.stringify(["AI", "Facility Management", "Technology", "Future"]),
      published: true,
      publishedAt: new Date(),
      viewCount: 0,
    },
    {
      slug: "reducing-overtime-with-computer-vision",
      title: "Case Study: Reducing Overtime Claims by 40% with Computer Vision",
      excerpt: "Learn how one manufacturing company saved over $200,000 annually by implementing AI-powered attendance tracking.",
      content: `A mid-sized manufacturing company with 200 employees was struggling with overtime claims that seemed disproportionate to actual work hours. Manual time tracking was prone to errors and manipulation.

## The Challenge

The company faced several issues:
- Buddy punching (employees clocking in for absent colleagues)
- Inaccurate overtime reporting
- Administrative burden of managing timesheets
- Disputes over actual hours worked

## The Solution

By implementing Cortex41's AI-powered attendance system with facial recognition, the company achieved:
- 100% accurate time tracking
- Elimination of buddy punching
- Automated overtime calculation
- Real-time attendance monitoring

## The Results

Within 6 months:
- 40% reduction in overtime claims
- $200,000+ annual savings
- 90% reduction in timesheet disputes
- 15 hours per week saved in administrative time

The ROI was achieved in just 4 months, with ongoing savings continuing to accumulate.`,
      featuredImageUrl: "/api/placeholder/1200/630",
      authorId: 1,
      category: "Case Studies",
      tags: JSON.stringify(["Case Study", "ROI", "Attendance", "Manufacturing"]),
      published: true,
      publishedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      viewCount: 0,
    },
    {
      slug: "5-ways-ai-improves-retail-operations",
      title: "5 Ways AI Improves Retail Operations",
      excerpt: "From customer analytics to theft prevention, discover how AI is transforming retail stores and increasing profitability.",
      content: `The retail industry is undergoing a digital transformation, with AI at the forefront of innovation. Here are five ways AI is revolutionizing retail operations.

## 1. Customer Analytics

AI-powered cameras track customer movement patterns, dwell times, and engagement with products. This data helps retailers optimize store layouts and product placement for maximum conversion.

## 2. Queue Management

Computer vision systems monitor checkout lines in real-time, alerting staff when additional registers need to be opened. This reduces wait times and improves customer satisfaction.

## 3. Theft Prevention

AI systems can detect suspicious behavior patterns and alert security personnel before theft occurs. This proactive approach has reduced shrinkage by up to 50% in pilot stores.

## 4. Inventory Management

Visual recognition systems can automatically track stock levels and alert staff when products need restocking, ensuring shelves are always full.

## 5. Heat Mapping

Understanding which areas of your store receive the most foot traffic helps optimize product placement and staffing levels throughout the day.

## Conclusion

Retailers implementing AI solutions are seeing 15-25% increases in profitability through a combination of increased sales and reduced losses. The technology pays for itself within months.`,
      featuredImageUrl: "/api/placeholder/1200/630",
      authorId: 1,
      category: "Retail",
      tags: JSON.stringify(["Retail", "AI", "Operations", "Technology"]),
      published: true,
      publishedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
      viewCount: 0,
    },
  ]);

  console.log("✅ Database seeded successfully!");
}

seed()
  .catch((error) => {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  })
  .then(() => {
    process.exit(0);
  });

