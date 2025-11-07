import { useState } from "react";
import { Play, Volume2, VolumeX } from "lucide-react";

interface ProductVideoPlayerProps {
  videoUrl?: string;
  fallbackImageUrl?: string;
  productName: string;
  className?: string;
}

/**
 * ProductVideoPlayer Component
 * Displays a looping video in product cards with muted autoplay
 * Falls back to image if video is not available
 */
export function ProductVideoPlayer({
  videoUrl,
  fallbackImageUrl,
  productName,
  className = "aspect-video bg-black rounded-lg overflow-hidden",
}: ProductVideoPlayerProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  if (!videoUrl) {
    // Fallback to image if no video URL
    return (
      <div className={className}>
        {fallbackImageUrl ? (
          <img
            src={fallbackImageUrl}
            alt={productName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center">
            <Play className="w-12 h-12 text-purple-400/50" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`${className} relative group`}>
      {/* Video Element */}
      <video
        src={videoUrl}
        autoPlay
        muted={isMuted}
        loop
        playsInline
        className="w-full h-full object-cover"
        onLoadedData={() => setIsLoading(false)}
        onError={() => {
          setHasError(true);
          setIsLoading(false);
        }}
      />

      {/* Loading State */}
      {isLoading && !hasError && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="animate-spin">
            <Play className="w-8 h-8 text-purple-400" />
          </div>
        </div>
      )}

      {/* Error State - Show fallback image */}
      {hasError && fallbackImageUrl && (
        <img
          src={fallbackImageUrl}
          alt={productName}
          className="absolute inset-0 w-full h-full object-cover"
        />
      )}

      {/* Mute/Unmute Button - Show on hover */}
      {!hasError && (
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="absolute bottom-2 right-2 bg-black/70 hover:bg-black/90 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label={isMuted ? "Unmute video" : "Mute video"}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
      )}

      {/* Play Icon Overlay - Show on hover when video is not loading */}
      {!isLoading && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
          <Play className="w-12 h-12 text-white opacity-0 group-hover:opacity-70 transition-opacity" />
        </div>
      )}
    </div>
  );
}

