import { useState } from "react";
import { Play, Pause, Maximize2, Volume2, VolumeX, X } from "lucide-react";

interface VideoPlayerProps {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  duration?: string;
}

export default function VideoPlayer({
  title,
  description,
  thumbnailUrl,
  videoUrl,
  duration,
}: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  // Demo video placeholder - in production, this would be actual video
  const demoThumbnail = thumbnailUrl || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop`;

  const handlePlay = () => {
    setIsPlaying(true);
    // In production, this would trigger actual video playback
  };

  const handleClose = () => {
    setIsPlaying(false);
    setIsFullscreen(false);
  };

  if (isPlaying && isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
        >
          <X className="w-6 h-6 text-white" />
        </button>
        <div className="w-full max-w-6xl mx-4">
          <div className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden">
            {videoUrl ? (
              <iframe
                src={videoUrl}
                className="w-full h-full"
                allowFullScreen
                title={title}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-white">
                  <Play className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg font-semibold">{title}</p>
                  <p className="text-sm text-slate-400 mt-2">Video content coming soon</p>
                </div>
              </div>
            )}
          </div>
          <div className="mt-4 text-white">
            <h3 className="text-xl font-bold">{title}</h3>
            {description && <p className="text-slate-400 mt-1">{description}</p>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      {/* Thumbnail */}
      <div className="relative aspect-video bg-slate-100 group cursor-pointer" onClick={handlePlay}>
        <img
          src={demoThumbnail}
          alt={title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg transform group-hover:scale-110 transition-transform">
            <Play className="w-8 h-8 text-va-blue ml-1" />
          </div>
        </div>
        {duration && (
          <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/80 rounded text-xs text-white font-medium">
            {duration}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-1">{title}</h3>
        {description && (
          <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
        )}
      </div>

      {/* Controls */}
      {isPlaying && !isFullscreen && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 bg-va-blue text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <div className="flex-1 h-1 bg-gray-200 rounded-full">
              <div className="w-1/3 h-full bg-va-blue rounded-full" />
            </div>
            <button
              onClick={() => setIsFullscreen(true)}
              className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
