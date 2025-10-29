import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2, Video as VideoIcon, Sparkles, X } from "lucide-react";
import { toast } from "sonner";

export default function AdminVideos() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<any>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const { data: videos, isLoading, refetch } = trpc.cms.videos.list.useQuery();
  const createVideo = trpc.cms.videos.create.useMutation({
    onSuccess: () => {
      toast.success("Video created successfully!");
      setIsDialogOpen(false);
      setTags([]);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create video");
    },
  });
  const updateVideo = trpc.cms.videos.update.useMutation({
    onSuccess: () => {
      toast.success("Video updated successfully!");
      setIsDialogOpen(false);
      setEditingVideo(null);
      setTags([]);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update video");
    },
  });
  const deleteVideo = trpc.cms.videos.delete.useMutation({
    onSuccess: () => {
      toast.success("Video deleted successfully!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete video");
    },
  });

  const generateTags = trpc.cms.videos.generateTags.useMutation({
    onSuccess: (data) => {
      setTags(data.tags);
      toast.success(`Generated ${data.tags.length} tags!`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to generate tags");
    },
  });

  const handleGenerateTags = (e: React.MouseEvent) => {
    e.preventDefault();
    const form = (e.target as HTMLElement).closest("form");
    if (!form) return;

    const formData = new FormData(form);
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const videoType = formData.get("videoType") as string;
    const moduleId = formData.get("moduleId") as string;

    if (!title) {
      toast.error("Please enter a title first");
      return;
    }

    generateTags.mutate({
      title,
      description: description || undefined,
      videoType: videoType || undefined,
      moduleId: moduleId || undefined,
    });
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim().toLowerCase())) {
      setTags([...tags, tagInput.trim().toLowerCase()]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      title: formData.get("title") as string,
      description: formData.get("description") as string || undefined,
      videoUrl: formData.get("videoUrl") as string,
      thumbnailUrl: formData.get("thumbnailUrl") as string || undefined,
      videoType: formData.get("videoType") as any,
      moduleId: formData.get("moduleId") as string || undefined,
      tags: tags.length > 0 ? JSON.stringify(tags) : undefined,
      published: formData.get("published") === "true",
    };

    if (editingVideo) {
      updateVideo.mutate({ id: editingVideo.id, ...data });
    } else {
      createVideo.mutate(data);
    }
  };

  const openDialog = (video?: any) => {
    setEditingVideo(video || null);
    if (video?.tags) {
      try {
        const parsedTags = JSON.parse(video.tags);
        setTags(Array.isArray(parsedTags) ? parsedTags : []);
      } catch {
        setTags([]);
      }
    } else {
      setTags([]);
    }
    setIsDialogOpen(true);
  };

  const videoTypeLabels: Record<string, string> = {
    hero: "Hero Section",
    module: "AI Module",
    testimonial: "Testimonial",
    case_study: "Case Study",
    other: "Other",
  };

  const moduleOptions = [
    { value: "workplace", label: "Workplace Analytics" },
    { value: "clinic", label: "Clinic Management" },
    { value: "access", label: "Access Management" },
    { value: "retail", label: "Retail Analytics" },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 bg-clip-text text-transparent">
              Video Manager
            </h1>
            <p className="text-muted-foreground mt-2">
              Manage all videos across your site
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => openDialog()}
                className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Video
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <form onSubmit={handleSubmit}>
                <DialogHeader>
                  <DialogTitle>
                    {editingVideo ? "Edit Video" : "Add New Video"}
                  </DialogTitle>
                  <DialogDescription>
                    {editingVideo
                      ? "Update the video details below"
                      : "Add a new video to your site"}
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="title">Title *</Label>
                    <Input
                      id="title"
                      name="title"
                      defaultValue={editingVideo?.title}
                      required
                      placeholder="e.g., Retail Analytics Demo"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      name="description"
                      defaultValue={editingVideo?.description}
                      placeholder="Brief description of the video"
                      rows={3}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="videoUrl">Video URL *</Label>
                    <Input
                      id="videoUrl"
                      name="videoUrl"
                      type="url"
                      defaultValue={editingVideo?.videoUrl}
                      required
                      placeholder="https://example.com/video.mp4"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
                    <Input
                      id="thumbnailUrl"
                      name="thumbnailUrl"
                      type="url"
                      defaultValue={editingVideo?.thumbnailUrl}
                      placeholder="https://example.com/thumbnail.jpg"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="videoType">Video Type *</Label>
                      <Select name="videoType" defaultValue={editingVideo?.videoType || "other"}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="hero">Hero Section</SelectItem>
                          <SelectItem value="module">AI Module</SelectItem>
                          <SelectItem value="testimonial">Testimonial</SelectItem>
                          <SelectItem value="case_study">Case Study</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="moduleId">AI Module (if applicable)</Label>
                      <Select name="moduleId" defaultValue={editingVideo?.moduleId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select module" />
                        </SelectTrigger>
                        <SelectContent>
                          {moduleOptions.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* AI Tag Generation */}
                  <div className="grid gap-2">
                    <div className="flex items-center justify-between">
                      <Label>Tags</Label>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleGenerateTags}
                        disabled={generateTags.isPending}
                        className="border-purple-500/50 text-purple-500 hover:bg-purple-500/10"
                      >
                        <Sparkles className="w-4 h-4 mr-2" />
                        {generateTags.isPending ? "Generating..." : "Generate with AI"}
                      </Button>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addTag();
                          }
                        }}
                        placeholder="Add a tag and press Enter"
                      />
                      <Button type="button" onClick={addTag} size="sm">
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border border-border rounded-md">
                      {tags.length > 0 ? (
                        tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="secondary"
                            className="bg-purple-500/20 text-purple-500 hover:bg-purple-500/30"
                          >
                            {tag}
                            <button
                              type="button"
                              onClick={() => removeTag(tag)}
                              className="ml-2 hover:text-purple-700"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No tags yet</span>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="published">Status *</Label>
                    <Select name="published" defaultValue={editingVideo?.published ? "true" : "false"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Published</SelectItem>
                        <SelectItem value="false">Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createVideo.isPending || updateVideo.isPending}>
                    {editingVideo ? "Update" : "Create"} Video
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Videos Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading videos...</p>
          </div>
        ) : videos && videos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => {
              let videoTags: string[] = [];
              if (video.tags) {
                try {
                  const parsed = JSON.parse(video.tags);
                  videoTags = Array.isArray(parsed) ? parsed : [];
                } catch {
                  videoTags = [];
                }
              }

              return (
                <Card key={video.id} className="glass-card border-border/50 hover:border-purple-500/50 transition-all">
                  <CardHeader>
                    <div className="aspect-video bg-muted rounded-lg overflow-hidden mb-4">
                      {video.thumbnailUrl ? (
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <VideoIcon className="w-12 h-12 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <CardTitle className="text-lg">{video.title}</CardTitle>
                    <CardDescription>
                      {videoTypeLabels[video.videoType]}
                      {video.moduleId && ` • ${moduleOptions.find(m => m.value === video.moduleId)?.label}`}
                    </CardDescription>
                    {videoTags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {videoTags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs bg-purple-500/10 text-purple-500">
                            {tag}
                          </Badge>
                        ))}
                        {videoTags.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{videoTags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openDialog(video)}
                      >
                        <Edit className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this video?")) {
                            deleteVideo.mutate({ id: video.id });
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                    <div className="mt-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        video.published
                          ? "bg-green-500/20 text-green-500"
                          : "bg-yellow-500/20 text-yellow-500"
                      }`}>
                        {video.published ? "Published" : "Draft"}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="glass-card border-border/50">
            <CardContent className="py-12 text-center">
              <VideoIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No videos yet</h3>
              <p className="text-muted-foreground mb-4">
                Get started by adding your first video
              </p>
              <Button onClick={() => openDialog()}>
                <Plus className="w-4 h-4 mr-2" />
                Add Video
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

