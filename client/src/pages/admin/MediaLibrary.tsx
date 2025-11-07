import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Upload,
  Image as ImageIcon,
  FileText,
  Video,
  Music,
  Trash2,
  Search,
  X,
  Loader2,
  Check,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function MediaLibrary() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<string[]>([]);
  const [filterType, setFilterType] = useState<string>("all"); // all, images, videos, audio, documents

  const { data: mediaFiles, refetch } = trpc.cms.media.list.useQuery();

  const updateMediaMutation = trpc.cms.media.update.useMutation({
    onSuccess: () => {
      toast.success("Media updated successfully");
      refetch();
      setEditDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update media");
    },
  });

  const deleteMediaMutation = trpc.cms.media.delete.useMutation({
    onSuccess: () => {
      toast.success("Media deleted successfully");
      refetch();
      setEditDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete media");
    },
  });

  const onDrop = async (acceptedFiles: File[]) => {
    for (const file of acceptedFiles) {
      try {
        setUploadingFiles((prev) => [...prev, file.name]);

        // Create FormData
        const formData = new FormData();
        formData.append("file", file);

        // Upload to server
        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Upload failed");
        }

        const data = await response.json();

        toast.success(`${file.name} uploaded successfully`);
        refetch();
      } catch (error) {
        console.error("Upload error:", error);
        toast.error(`Failed to upload ${file.name}`);
      } finally {
        setUploadingFiles((prev) => prev.filter((name) => name !== file.name));
      }
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"],
      "video/*": [".mp4", ".webm", ".ogg"],
      "audio/*": [".mp3", ".wav", ".ogg"],
      "application/pdf": [".pdf"],
    },
    maxSize: 16 * 1024 * 1024, // 16MB
  });

  const handleEdit = (media: any) => {
    setSelectedMedia(media);
    setEditDialogOpen(true);
  };

  const handleUpdate = () => {
    if (!selectedMedia) return;

    updateMediaMutation.mutate({
      id: selectedMedia.id,
      alt: selectedMedia.alt,
      caption: selectedMedia.caption,
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this media file?")) {
      deleteMediaMutation.mutate({ id });
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return <ImageIcon className="w-5 h-5" />;
    if (fileType.startsWith("video/")) return <Video className="w-5 h-5" />;
    if (fileType.startsWith("audio/")) return <Music className="w-5 h-5" />;
    return <FileText className="w-5 h-5" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const filteredMedia = mediaFiles?.filter((media) => {
    const matchesSearch = media.originalFilename.toLowerCase().includes(searchQuery.toLowerCase());
    if (filterType === "all") return matchesSearch;
    if (filterType === "images") return matchesSearch && media.mimeType?.startsWith("image/");
    if (filterType === "videos") return matchesSearch && media.mimeType?.startsWith("video/");
    if (filterType === "audio") return matchesSearch && media.mimeType?.startsWith("audio/");
    if (filterType === "documents") return matchesSearch && (media.mimeType?.includes("pdf") || media.mimeType?.includes("document"));
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Media Library</h1>
        <p className="text-muted-foreground mt-2">
          Upload and manage all your media files - images, videos, audio, and documents
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { value: "all", label: "All Files" },
          { value: "images", label: "Images" },
          { value: "videos", label: "Videos" },
          { value: "audio", label: "Audio" },
          { value: "documents", label: "Documents" },
        ].map((filter) => (
          <Button
            key={filter.value}
            variant={filterType === filter.value ? "default" : "outline"}
            onClick={() => setFilterType(filter.value)}
            className="rounded-full"
          >
            {filter.label}
          </Button>
        ))}
      </div>

      {/* Upload Area */}
      <Card>
        <CardHeader>
          <CardTitle>Upload Files</CardTitle>
          <CardDescription>
            Drag and drop files here or click to browse. Max file size: 16MB
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
              isDragActive
                ? "border-primary bg-primary/5"
                : "border-border hover:border-primary/50"
            }`}
          >
            <input {...getInputProps()} />
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            {isDragActive ? (
              <p className="text-lg font-medium">Drop files here...</p>
            ) : (
              <>
                <p className="text-lg font-medium mb-2">
                  Drag & drop files here, or click to select
                </p>
                <p className="text-sm text-muted-foreground">
                  Supports: Images, Videos, Audio, PDF
                </p>
              </>
            )}
          </div>

          {/* Uploading Files */}
          {uploadingFiles.length > 0 && (
            <div className="mt-4 space-y-2">
              {uploadingFiles.map((filename) => (
                <div
                  key={filename}
                  className="flex items-center gap-2 p-2 bg-muted rounded"
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Uploading {filename}...</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        {searchQuery && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSearchQuery("")}
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Media Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
        <AnimatePresence>
          {filteredMedia?.map((media) => (
            <motion.div
              key={media.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="group relative"
            >
              <Card className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-square bg-muted relative">
                  {media.fileType.startsWith("image/") ? (
                    <img
                      src={media.fileUrl}
                      alt={media.alt || media.originalFilename}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {getFileIcon(media.fileType)}
                    </div>
                  )}

                  {/* Overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleEdit(media)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(media.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <CardContent className="p-3">
                  <p className="text-sm font-medium truncate">
                    {media.originalFilename}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(media.fileSize)}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredMedia?.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <ImageIcon className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">No media files found</p>
            <p className="text-sm text-muted-foreground">
              {searchQuery
                ? "Try a different search term"
                : "Upload your first file to get started"}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Media</DialogTitle>
            <DialogDescription>
              Update the alt text and caption for this media file
            </DialogDescription>
          </DialogHeader>

          {selectedMedia && (
            <div className="space-y-4">
              {selectedMedia.fileType.startsWith("image/") && (
                <div className="aspect-video bg-muted rounded-lg overflow-hidden">
                  <img
                    src={selectedMedia.fileUrl}
                    alt={selectedMedia.alt || selectedMedia.originalFilename}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label>Filename</Label>
                <Input value={selectedMedia.originalFilename} disabled />
              </div>

              <div className="space-y-2">
                <Label htmlFor="alt">Alt Text</Label>
                <Input
                  id="alt"
                  value={selectedMedia.alt || ""}
                  onChange={(e) =>
                    setSelectedMedia({ ...selectedMedia, alt: e.target.value })
                  }
                  placeholder="Describe this image for accessibility"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="caption">Caption</Label>
                <Textarea
                  id="caption"
                  value={selectedMedia.caption || ""}
                  onChange={(e) =>
                    setSelectedMedia({
                      ...selectedMedia,
                      caption: e.target.value,
                    })
                  }
                  placeholder="Add a caption (optional)"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>File URL</Label>
                <div className="flex gap-2">
                  <Input value={selectedMedia.fileUrl} disabled />
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(selectedMedia.fileUrl);
                      toast.success("URL copied to clipboard");
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdate}
              disabled={updateMediaMutation.isLoading}
            >
              {updateMediaMutation.isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

