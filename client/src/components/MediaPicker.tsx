import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Image, Video, Music, FileText, Upload } from "lucide-react";

interface MediaPickerProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: { url: string; fileName: string; fileType: string }) => void;
  fileTypes?: string[]; // e.g., ["image", "video"]
}

/**
 * Reusable Media Picker Component
 * Can be used across any project to select media from library
 * 
 * Usage:
 * const [mediaPickerOpen, setMediaPickerOpen] = useState(false);
 * const [selectedMedia, setSelectedMedia] = useState<any>(null);
 * 
 * <MediaPicker
 *   open={mediaPickerOpen}
 *   onClose={() => setMediaPickerOpen(false)}
 *   onSelect={(media) => setSelectedMedia(media)}
 *   fileTypes={["image", "video"]}
 * />
 */

export function MediaPicker({
  open,
  onClose,
  onSelect,
  fileTypes = ["image", "video", "audio", "document"],
}: MediaPickerProps) {
  const [selectedTab, setSelectedTab] = useState("image");
  const [searchQuery, setSearchQuery] = useState("");
  const [mediaList, setMediaList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const getFileTypeIcon = (fileType: string) => {
    switch (fileType) {
      case "image":
        return <Image className="w-4 h-4" />;
      case "video":
        return <Video className="w-4 h-4" />;
      case "audio":
        return <Music className="w-4 h-4" />;
      case "document":
        return <FileText className="w-4 h-4" />;
      default:
        return <Upload className="w-4 h-4" />;
    }
  };

  const handleSelectMedia = (media: any) => {
    onSelect({
      url: media.url,
      fileName: media.fileName,
      fileType: media.fileType,
    });
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Media</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search */}
          <div>
            <Input
              placeholder="Search media..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Tabs for file types */}
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="image">Images</TabsTrigger>
              <TabsTrigger value="video">Videos</TabsTrigger>
              <TabsTrigger value="audio">Audio</TabsTrigger>
              <TabsTrigger value="document">Documents</TabsTrigger>
            </TabsList>

            {fileTypes.includes("image") && (
              <TabsContent value="image" className="space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  {/* Placeholder for media grid */}
                  <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                    <Image className="w-8 h-8" />
                  </div>
                </div>
              </TabsContent>
            )}

            {fileTypes.includes("video") && (
              <TabsContent value="video" className="space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  {/* Placeholder for media grid */}
                  <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center text-gray-400">
                    <Video className="w-8 h-8" />
                  </div>
                </div>
              </TabsContent>
            )}

            {fileTypes.includes("audio") && (
              <TabsContent value="audio" className="space-y-4">
                <div className="space-y-2">
                  {/* Placeholder for audio list */}
                  <div className="p-4 bg-gray-100 rounded-lg flex items-center gap-3 text-gray-400">
                    <Music className="w-6 h-6" />
                    <span>No audio files</span>
                  </div>
                </div>
              </TabsContent>
            )}

            {fileTypes.includes("document") && (
              <TabsContent value="document" className="space-y-4">
                <div className="space-y-2">
                  {/* Placeholder for document list */}
                  <div className="p-4 bg-gray-100 rounded-lg flex items-center gap-3 text-gray-400">
                    <FileText className="w-6 h-6" />
                    <span>No documents</span>
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button disabled>
              Select
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

