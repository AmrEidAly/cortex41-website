import { useState } from "react";
import { PlayCircle, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";

interface VideoPlayerProps {
  videoUrl: string;
  posterUrl?: string;
  title?: string;
  autoPlay?: boolean;
  loop?: boolean;
  muted?: boolean;
  controls?: boolean;
  className?: string;
}

export default function VideoPlayer({
  videoUrl,
  posterUrl,
  title,
  autoPlay = false,
  loop = false,
  muted = true,
  controls = true,
  className = ""
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [showControls, setShowControls] = useState(!autoPlay);

  const handlePlayPause = (e: React.MouseEvent) => {
    e.preventDefault();
    const video = e.currentTarget.parentElement?.querySelector('video');
    if (video) {
      if (isPlaying) {
        video.pause();
      } else {
        video.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className={`relative group ${className}`}>
      <video
        className="w-full h-full object-cover rounded-lg"
        src={videoUrl}
        poster={posterUrl}
        autoPlay={autoPlay}
        loop={loop}
        muted={muted}
        controls={controls && !showControls ? false : controls}
        playsInline
        onPlay={() => {
          setIsPlaying(true);
          setShowControls(false);
        }}
        onPause={() => setIsPlaying(false)}
      >
        Your browser does not support the video tag.
      </video>
      
      {/* Custom play/pause overlay */}
      {showControls && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg transition-opacity group-hover:opacity-100">
          <Button
            size="lg"
            variant="secondary"
            className="w-20 h-20 rounded-full bg-white/90 hover:bg-white"
            onClick={handlePlayPause}
          >
            {isPlaying ? (
              <Pause className="h-10 w-10 text-primary" />
            ) : (
              <PlayCircle className="h-10 w-10 text-primary" />
            )}
          </Button>
        </div>
      )}
      
      {title && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 rounded-b-lg">
          <p className="text-white font-semibold">{title}</p>
        </div>
      )}
    </div>
  );
}

