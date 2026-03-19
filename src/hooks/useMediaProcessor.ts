import { useEffect, useState } from 'react';
import type { AppSettings } from '../types';
import { generateLUT } from '../utils/curveUtils';

interface UseMediaProcessorProps {
    settings: AppSettings;
    videoRef: React.RefObject<HTMLVideoElement | null>;
    imageRef: React.RefObject<HTMLImageElement | null>;
    mediaType: 'video' | 'image' | null;
    canvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export const useMediaProcessor = ({
    settings,
    videoRef,
    imageRef,
    mediaType,
    canvasRef,
}: UseMediaProcessorProps) => {
    const [gridData, setGridData] = useState<number[][]>([]);

    useEffect(() => {
        let animationFrameId: number;
        let frameCount = 0;
        let lastSettingsString = '';
        let hasGeneratedFrame = false;

        const processFrame = () => {
            const canvas = canvasRef.current;
            if (!canvas) return;

            let source: HTMLVideoElement | HTMLImageElement | null = null;
            let width = 0;
            let height = 0;
            let isStatic = false;

            if (mediaType === 'video' && videoRef.current) {
                source = videoRef.current;
                width = videoRef.current.videoWidth;
                height = videoRef.current.videoHeight;
                if (videoRef.current.paused && !videoRef.current.seeking) {
                    isStatic = true;
                }
            } else if (mediaType === 'image' && imageRef.current) {
                source = imageRef.current;
                width = imageRef.current.naturalWidth;
                height = imageRef.current.naturalHeight;
                isStatic = true;
            }

            if (!source || width === 0 || height === 0) {
                animationFrameId = requestAnimationFrame(processFrame);
                return;
            }

            const currentSettingsString = JSON.stringify(settings);

            // Compute LUTs before processing frame directly inside loop (avoids stale closures since effect reruns on settings change)
            const lutM = generateLUT(settings.curves.master);
            const lutR = generateLUT(settings.curves.red);
            const lutG = generateLUT(settings.curves.green);
            const lutB = generateLUT(settings.curves.blue);

            // If media is static (paused video or image) and settings haven't changed, 
            // and we already have generated data, skip expensive processing.
            if (isStatic && hasGeneratedFrame && lastSettingsString === currentSettingsString) {
                animationFrameId = requestAnimationFrame(processFrame);
                return;
            }

            if (!isStatic) {
                frameCount++;
                if (frameCount % settings.frameRate !== 0) {
                    animationFrameId = requestAnimationFrame(processFrame);
                    return;
                }
            }

            // Dynamically calculate grid dimensions based on the longest edge of the media.
            // If settings.gridSize is 150, the longest edge will always have 150 cells.
            const maxDimension = Math.max(width, height);
            const cellWidth = maxDimension / settings.gridSize;

            const cols = Math.max(1, Math.floor(width / cellWidth));
            const rows = Math.max(1, Math.floor(height / cellWidth));

            // OPTIMIZATION: Shrink canvas to exactly cols * rows dimensions.
            // This forces the browser to do the downscaling natively, so we only 
            // process exactly cols * rows pixels, rather than reading a 4K frame.
            if (canvas.width !== cols) canvas.width = cols;
            if (canvas.height !== rows) canvas.height = rows;

            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) return;

            ctx.drawImage(source, 0, 0, cols, rows);
            const imageData = ctx.getImageData(0, 0, cols, rows);
            const data = imageData.data;

            const newGridData: number[][] = [];

            for (let y = 0; y < rows; y++) {
                const rowData: number[] = [];
                for (let x = 0; x < cols; x++) {
                    const index = (y * cols + x) * 4;
                    const r = lutM[lutR[data[index]]];
                    const g = lutM[lutG[data[index + 1]]];
                    const b = lutM[lutB[data[index + 2]]];

                    let luminance = 0.299 * r + 0.587 * g + 0.114 * b;
                    luminance = Math.min(255, Math.max(0, luminance));

                    // Reverse mapping: 255 (Brightest) -> Level 1 (index 0), 0 (Darkest) -> Level 7 (index 6)
                    let level = 6 - Math.floor((luminance / 256) * 7);
                    if (settings.invertAssets) {
                        level = 6 - level;
                    }
                    const clampedLevel = Math.max(0, Math.min(6, level));

                    rowData.push(clampedLevel);
                }
                newGridData.push(rowData);
            }

            setGridData(newGridData);
            lastSettingsString = currentSettingsString;
            hasGeneratedFrame = true;
            animationFrameId = requestAnimationFrame(processFrame);
        };

        animationFrameId = requestAnimationFrame(processFrame);
        return () => cancelAnimationFrame(animationFrameId);
    }, [settings, videoRef, imageRef, mediaType]);

    return { gridData };
};
