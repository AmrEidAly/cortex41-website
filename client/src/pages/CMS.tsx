import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit2, Trash2, Eye, Save } from "lucide-react";
import { MediaPicker } from "@/components/MediaPicker";
import { trpc } from "@/lib/trpc";

/**
 * CMS Page Builder
 * Reusable content management system for building pages
 * Accessible at /cms
 * 
 * Features:
 * - Create and manage pages
 * - Drag-and-drop page builder (via Puck)
 * - Media picker for images/videos
 * - Template system
 * - Multi-site support
 */

export default function CMS() {
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("pages");
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<any>(null);
  const [pages, setPages] = useState<any[]>([]);
  const [newPageTitle, setNewPageTitle] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Fetch pages on mount
  const { data: pagesList } = trpc.cms.pages.list.useQuery();
  const createPageMutation = trpc.cms.pages.create.useMutation();

  // Update pages when data loads
  useEffect(() => {
    if (pagesList && pagesList.length > 0) {
      setPages(pagesList);
    }
  }, [pagesList]);

  const handleCreatePage = async () => {
    if (!newPageTitle.trim()) return;
    
    setIsCreating(true);
    try {
      const newPage = await createPageMutation.mutateAsync({
        title: newPageTitle,
        slug: newPageTitle.toLowerCase().replace(/\s+/g, "-"),
        siteId: "1", // Default site
      });
      
      setPages((prevPages) => [...prevPages, newPage]);
      setNewPageTitle("");
    } catch (error) {
      console.error("Failed to create page:", error);
    } finally {
      setIsCreating(false);
    }
  };

  // Check if user is admin
  if (!isAuthenticated || user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>You need admin access to use the CMS</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Content Management System</h1>
              <p className="text-muted-foreground mt-1">Build and manage your website content</p>
            </div>
            <Button size="lg" className="gap-2">
              <Plus className="w-4 h-4" />
              New Page
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="pages">Pages</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
          </TabsList>

          {/* Pages Tab */}
          <TabsContent value="pages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Pages</CardTitle>
                <CardDescription>Create and manage pages for your website</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {/* New Page Form */}
                  <div className="flex gap-2 p-4 bg-muted rounded-lg">
                    <Input
                      placeholder="Enter page title..."
                      value={newPageTitle}
                      onChange={(e) => setNewPageTitle(e.target.value)}
                    />
                    <Button onClick={handleCreatePage} disabled={isCreating || !newPageTitle.trim()} className="gap-2">
                      {isCreating ? "Creating..." : "Create"}
                    </Button>
                  </div>

                  {/* Pages List */}
                  {pages.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No pages yet. Create your first page!</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {pages.map((page: any) => (
                        <div
                          key={page.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted transition"
                        >
                          <div>
                            <h3 className="font-medium">{page.title}</h3>
                            <p className="text-sm text-muted-foreground">/{page.slug}</p>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" className="gap-2">
                              <Eye className="w-4 h-4" />
                              Preview
                            </Button>
                            <Button size="sm" variant="ghost" className="gap-2">
                              <Edit2 className="w-4 h-4" />
                              Edit
                            </Button>
                            <Button size="sm" variant="ghost" className="gap-2 text-destructive">
                              <Trash2 className="w-4 h-4" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Page Templates</CardTitle>
                <CardDescription>Pre-built templates to speed up page creation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Landing Page Template */}
                  <div className="border rounded-lg p-4 hover:bg-muted transition cursor-pointer">
                    <div className="aspect-video bg-gradient-to-br from-purple-500 to-cyan-500 rounded-lg mb-4"></div>
                    <h3 className="font-medium">Landing Page</h3>
                    <p className="text-sm text-muted-foreground mt-1">Hero section with CTA</p>
                    <Button size="sm" className="w-full mt-4">Use Template</Button>
                  </div>

                  {/* Blog Template */}
                  <div className="border rounded-lg p-4 hover:bg-muted transition cursor-pointer">
                    <div className="aspect-video bg-gradient-to-br from-blue-500 to-indigo-500 rounded-lg mb-4"></div>
                    <h3 className="font-medium">Blog Post</h3>
                    <p className="text-sm text-muted-foreground mt-1">Article with featured image</p>
                    <Button size="sm" className="w-full mt-4">Use Template</Button>
                  </div>

                  {/* Product Template */}
                  <div className="border rounded-lg p-4 hover:bg-muted transition cursor-pointer">
                    <div className="aspect-video bg-gradient-to-br from-green-500 to-teal-500 rounded-lg mb-4"></div>
                    <h3 className="font-medium">Product Page</h3>
                    <p className="text-sm text-muted-foreground mt-1">Product showcase with gallery</p>
                    <Button size="sm" className="w-full mt-4">Use Template</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Media Tab */}
          <TabsContent value="media" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Media Library</CardTitle>
                <CardDescription>Manage all your media files</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Button
                    onClick={() => setMediaPickerOpen(true)}
                    className="w-full gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Browse Media
                  </Button>

                  {selectedMedia && (
                    <div className="p-4 border rounded-lg">
                      <p className="text-sm font-medium">Selected: {selectedMedia.fileName}</p>
                      <p className="text-xs text-muted-foreground mt-1">{selectedMedia.url}</p>
                    </div>
                  )}

                  <div className="text-center py-12 text-muted-foreground">
                    <p>Media library integration coming soon</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Media Picker */}
      <MediaPicker
        open={mediaPickerOpen}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(media) => {
          setSelectedMedia(media);
          setMediaPickerOpen(false);
        }}
      />
    </div>
  );
}

