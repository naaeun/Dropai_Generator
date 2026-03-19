import { useRef } from 'react';
import { Controls } from './components/Controls';
import { VideoProcessor } from './components/VideoProcessor';
import type { VideoProcessorRef } from './components/VideoProcessor';
import { useSettings } from './contexts/SettingsContext';
import { useMedia } from './contexts/MediaContext';
import Level7Bg from './assets/Level 7.png';

function AppContent() {
  const { settings } = useSettings();
  const { videoRef, imageRef } = useMedia();
  const processorRef = useRef<VideoProcessorRef>(null);

  const handleExportImage = (format: 'png' | 'jpeg') => {
    processorRef.current?.exportImage(format);
  };

  const handleToggleRecording = () => {
    processorRef.current?.toggleRecording();
  };

  return (
    <div
      className="flex h-screen w-full relative"
      style={{
        backgroundColor: settings.backgroundColor,
      }}
    >
      <Controls
        onExportImage={handleExportImage}
        onToggleRecording={handleToggleRecording}
      />

      <div
        className="flex-1 relative overflow-hidden transition-colors duration-500 ease-in-out"
        style={{
          backgroundColor: settings.backgroundColor,
          backgroundImage: `url('${Level7Bg}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-black/20 pointer-events-none" /> {/* Subtle overlay so it acts as a background */}
        <VideoProcessor ref={processorRef} />
      </div>

      <video
        ref={videoRef}
        className="hidden"
        loop
        playsInline
        muted
      />
      <img
        ref={imageRef}
        className="hidden"
        alt="hidden processor"
      />
    </div>
  );
}

export default AppContent;
