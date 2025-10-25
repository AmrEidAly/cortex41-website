import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Facebook, Linkedin, Twitter } from "lucide-react";
import { APP_TITLE } from "@/const";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Footer() {
  const [email, setEmail] = useState("");
  const subscribeNewsletter = trpc.newsletter.subscribe.useMutation();

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    try {
      await subscribeNewsletter.mutateAsync({ email });
      toast.success("Successfully subscribed to our newsletter!");
      setEmail("");
    } catch (error) {
      toast.error("Failed to subscribe. Please try again.");
    }
  };

  const footerLinks = {
    company: [
      { label: "About Us", href: "/about" },
      { label: "Our Vision", href: "/vision" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
    solutions: [
      { label: "Office", href: "/use-cases/office" },
      { label: "Retail & Malls", href: "/use-cases/retail" },
      { label: "Hotels & Restaurants", href: "/use-cases/hotels" },
      { label: "Factories & Industrial", href: "/use-cases/factories" },
      { label: "Construction", href: "/use-cases/construction" },
    ],
    resources: [
      { label: "Blog", href: "/blog" },
      { label: "Documentation", href: "/docs" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Support", href: "/support" },
    ],
  };

  return (
    <footer className="bg-card border-t border-border">
      <div className="container py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 md:gap-12">
          {/* Brand & Newsletter */}
          <div className="lg:col-span-2">
            <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              {APP_TITLE}
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              AI-powered computer vision solutions for modern businesses. Transform your CCTV cameras into intelligent monitoring systems.
            </p>
            <div className="mb-6">
              <h4 className="text-sm font-semibold mb-3">Subscribe to Our Newsletter</h4>
              <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1"
                  disabled={subscribeNewsletter.isPending}
                />
                <Button
                  type="submit"
                  variant="default"
                  disabled={subscribeNewsletter.isPending}
                >
                  {subscribeNewsletter.isPending ? "..." : "Subscribe"}
                </Button>
              </form>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-muted-foreground">Follow Us:</span>
              <a
                href="https://linkedin.com/company/cortex41"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://facebook.com/cortex41"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com/cortex41"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>
                    <a className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Solutions Links */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Solutions</h4>
            <ul className="space-y-3">
              {footerLinks.solutions.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>
                    <a className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h4 className="text-sm font-semibold mb-4">Resources</h4>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.href}>
                  <Link href={link.href}>
                    <a className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link.label}
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Cortex 41. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              <p className="text-sm text-muted-foreground">
                Dubai | Abu Dhabi | Lisbon
              </p>
              <a
                href="mailto:info@cortex41.ai"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                info@cortex41.ai
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

