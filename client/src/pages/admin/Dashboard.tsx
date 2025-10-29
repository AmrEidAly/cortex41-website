import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Video, FileText, Image, Package, Users, Mail, TrendingUp, Eye } from "lucide-react";

export default function AdminDashboard() {
  // TODO: Fetch real stats from API
  const stats = [
    { label: "Total Videos", value: "12", icon: Video, change: "+2 this week", color: "text-purple-500" },
    { label: "Content Blocks", value: "45", icon: FileText, change: "+5 this week", color: "text-cyan-500" },
    { label: "Media Files", value: "128", icon: Image, change: "+18 this week", color: "text-green-500" },
    { label: "Products", value: "2", icon: Package, change: "No change", color: "text-orange-500" },
    { label: "Total Users", value: "234", icon: Users, change: "+12 this month", color: "text-blue-500" },
    { label: "Contact Forms", value: "18", icon: Mail, change: "8 unread", color: "text-pink-500" },
  ];

  const recentActivity = [
    { action: "Video uploaded", item: "Retail Analytics Demo", time: "2 hours ago" },
    { action: "Content updated", item: "Hero section text", time: "5 hours ago" },
    { action: "New user registered", item: "john@example.com", time: "1 day ago" },
    { action: "Product updated", item: "Starter Kit 10", time: "2 days ago" },
    { action: "Contact form submitted", item: "Demo request from Acme Corp", time: "3 days ago" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary via-cyan-500 to-green-500 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Welcome back! Here's what's happening with your site.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="glass-card border-border/50 hover:border-primary/50 transition-all">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </CardTitle>
                  <Icon className={`w-5 h-5 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.change}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Activity */}
        <Card className="glass-card border-border/50">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates and changes to your site</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-4 pb-4 border-b border-border/50 last:border-0 last:pb-0">
                  <div className="w-2 h-2 rounded-full bg-primary mt-2" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-sm text-muted-foreground">{activity.item}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="glass-card border-border/50 hover:border-primary/50 transition-all cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="w-5 h-5 text-purple-500" />
                Manage Videos
              </CardTitle>
              <CardDescription>Upload and organize your video content</CardDescription>
            </CardHeader>
          </Card>

          <Card className="glass-card border-border/50 hover:border-primary/50 transition-all cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-cyan-500" />
                Edit Content
              </CardTitle>
              <CardDescription>Update text and content blocks across your site</CardDescription>
            </CardHeader>
          </Card>

          <Card className="glass-card border-border/50 hover:border-primary/50 transition-all cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-5 h-5 text-green-500" />
                Media Library
              </CardTitle>
              <CardDescription>Browse and manage your images and files</CardDescription>
            </CardHeader>
          </Card>

          <Card className="glass-card border-border/50 hover:border-primary/50 transition-all cursor-pointer">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5 text-orange-500" />
                Manage Products
              </CardTitle>
              <CardDescription>Edit pricing, features, and product details</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}

