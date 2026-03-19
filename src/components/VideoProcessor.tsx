import { useRef, useImperativeHandle, forwardRef, useState, useEffect } from 'react';
import { useMediaProcessor } from '../hooks/useMediaProcessor';
import { PatternGrid } from './PatternGrid';
import { useMediaExport } from '../hooks/useMediaExport';
import { useSettings } from '../contexts/SettingsContext';
import { useMedia } from '../contexts/MediaContext';

export interface VideoProcessorRef {
    exportImage: (format: 'png' | 'jpeg') => void;
    toggleRecording: () => void;
    isRecording: boolean;
    canExport: boolean;
}

export const VideoProcessor = forwardRef<VideoProcessorRef, {}>(
    (_, ref) => {
        const { settings } = useSettings();
        const { videoRef, imageRef, mediaType } = useMedia();

        const containerRef = useRef<HTMLDivElement>(null);
        const canvasRef = useRef<HTMLCanvasElement>(null);
        const [dim, setDim] = useState({ width: 0, height: 0 });

        const { gridData } = useMediaProcessor({
            settings,
            videoRef,
            imageRef,
            mediaType,
            canvasRef
        });

        // Determine source media dimensions dynamically for the export canvas
        useEffect(() => {
            if (mediaType === 'video' && videoRef.current) {
                setDim({ width: videoRef.current.videoWidth, height: videoRef.current.videoHeight });
            } else if (mediaType === 'image' && imageRef.current) {
                setDim({ width: imageRef.current.naturalWidth, height: imageRef.current.naturalHeight });
            }
        }, [mediaType, gridData]);

        // Ensure a minimum resolution for export so complex assets don't get garbled at small sizes
        const TARGET_CELL_SIZE = 12;
        let exportWidth = dim.width || 1920;
        let exportHeight = dim.height || 1080;

        if (dim.width > 0 && dim.height > 0) {
            const minWidth = settings.gridSize * TARGET_CELL_SIZE;
            if (exportWidth < minWidth) {
                const scale = minWidth / exportWidth;
                exportWidth = Math.round(exportWidth * scale);
                exportHeight = Math.round(exportHeight * scale);
            }
        }

        const { exportImage, toggleRecording, isRecording, imagesLoaded } = useMediaExport({
            settings,
            gridData,
            canvasWidth: exportWidth,
            canvasHeight: exportHeight
        });

        useImperativeHandle(ref, () => ({
            exportImage,
            toggleRecording,
            isRecording,
            canExport: imagesLoaded && gridData.length > 0 && dim.width > 0
        }));

        return (
            <div className="flex-1 h-full flex items-center justify-center p-8 lg:p-12 relative" ref={containerRef}>
                {isRecording && (
                    <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-2 animate-pulse z-50">
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                        Recording...
                    </div>
                )}

                <canvas ref={canvasRef} className="hidden" />
                <PatternGrid gridData={gridData} settings={settings} />
            </div>
        );
    }
);
