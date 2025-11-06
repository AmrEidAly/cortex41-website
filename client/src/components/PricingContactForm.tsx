import { useState } from "react";
import { trpc } from "@/lib/trpc";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Mail, User, Building, Camera, Clock, Send } from "lucide-react";

interface PricingContactFormProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  productName: string;
  productId?: string;
}

export default function PricingContactForm({
  isOpen,
  onOpenChange,
  productName,
  productId,
}: PricingContactFormProps) {
  const [formData, setFormData] = useState({
    productName,
    numCameras: "1",
    interval: "monthly",
    name: "",
    email: "",
    company: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitMutation = trpc.contacts.submitPricingInquiry.useMutation({
    onSuccess: () => {
      toast.success("Thank you! We'll contact you shortly with pricing information.");
      setFormData({
        productName,
        numCameras: "1",
        interval: "monthly",
        name: "",
        email: "",
        company: "",
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(`Failed to submit: ${error.message}`);
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!formData.email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      toast.error("Please enter a valid email");
      return;
    }

    setIsSubmitting(true);
    try {
      await submitMutation.mutateAsync({
        productName: formData.productName,
        numCameras: parseInt(formData.numCameras),
        interval: formData.interval,
        name: formData.name,
        email: formData.email,
        company: formData.company || undefined,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>Get Pricing for {productName}</span>
          </DialogTitle>
          <DialogDescription>
            Fill out the form below and we'll send you detailed pricing information
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Product Name (Read-only) */}
          <div>
            <Label htmlFor="productName" className="text-sm">
              Solution
            </Label>
            <div className="mt-1 p-3 bg-muted rounded-md border border-border">
              <p className="font-medium text-sm">{formData.productName}</p>
            </div>
          </div>

          {/* Number of Cameras */}
          <div>
            <Label htmlFor="numCameras" className="text-sm">
              Number of Cameras
            </Label>
            <div className="relative mt-1">
              <Camera className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="numCameras"
                type="number"
                min="1"
                max="10000"
                value={formData.numCameras}
                onChange={(e) =>
                  setFormData({ ...formData, numCameras: e.target.value })
                }
                className="pl-10"
                placeholder="1"
              />
            </div>
          </div>

          {/* Interval/Frequency */}
          <div>
            <Label htmlFor="interval" className="text-sm">
              Billing Interval
            </Label>
            <div className="relative mt-1">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <select
                id="interval"
                value={formData.interval}
                onChange={(e) =>
                  setFormData({ ...formData, interval: e.target.value })
                }
                className="w-full pl-10 pr-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="semi-annual">Semi-Annual</option>
                <option value="annual">Annual</option>
              </select>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t my-2" />

          {/* Name (Required) */}
          <div>
            <Label htmlFor="name" className="text-sm">
              Full Name <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="pl-10"
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          {/* Email (Required) */}
          <div>
            <Label htmlFor="email" className="text-sm">
              Email Address <span className="text-red-500">*</span>
            </Label>
            <div className="relative mt-1">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="pl-10"
                placeholder="john@example.com"
                required
              />
            </div>
          </div>

          {/* Company (Optional) */}
          <div>
            <Label htmlFor="company" className="text-sm">
              Company Name <span className="text-muted-foreground text-xs">(Optional)</span>
            </Label>
            <div className="relative mt-1">
              <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                id="company"
                type="text"
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
                className="pl-10"
                placeholder="Your Company"
              />
            </div>
          </div>

          {/* Info Text */}
          <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md">
            <p className="text-xs text-blue-600 dark:text-blue-400">
              Our sales team will contact you within 24 hours with customized pricing based on your requirements.
            </p>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Get Pricing
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

