import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { CreditCard, ArrowLeft, Calendar, DollarSign, RefreshCw } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useEffect } from "react";

export default function Subscriptions() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!user) {
      setLocation("/login");
    }
  }, [user, setLocation]);

  if (!user) {
    return null;
  }

  // Mock subscriptions data - will be replaced with actual API call
  const subscriptions: any[] = [];

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border/40 bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard">
                <ArrowLeft className="w-5 h-5" />
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold">My Subscriptions</h1>
              <p className="text-muted-foreground mt-1">
                Manage your active subscriptions
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {subscriptions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
              <CardContent className="py-16">
                <div className="text-center">
                  <CreditCard className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-2xl font-bold mb-2">No active subscriptions</h3>
                  <p className="text-muted-foreground mb-6">
                    Subscribe to our AI solutions for continuous updates and support
                  </p>
                  <Button asChild size="lg">
                    <Link href="/products">View Subscription Plans</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {subscriptions.map((subscription, index) => (
              <motion.div
                key={subscription.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="border-border/40 bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{subscription.productName}</CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-2">
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            ${subscription.price}/month
                          </span>
                          <span className="flex items-center gap-1">
                            <RefreshCw className="w-4 h-4" />
                            Renews {new Date(subscription.nextBilling).toLocaleDateString()}
                          </span>
                        </CardDescription>
                      </div>
                      <Badge variant="default">
                        Active
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-3">
                      <Button variant="outline" size="sm">
                        Manage Subscription
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive">
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

