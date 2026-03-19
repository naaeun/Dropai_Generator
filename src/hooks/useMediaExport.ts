import { useState, useRef, useEffect, useCallback } from 'react';
import type { AppSettings } from '../types';
import { usePatternAssets } from './usePatternAssets';
import { drawGridToCanvas } from '../utils/canvasUtils';

interface UseMediaExportProps {
    settings: AppSettings;
    gridData: number[][];
    canvasWidth: number;
    canvasHeight: number;
}

export const useMediaExport = ({ settings, gridData, canvasWidth, canvasHeight }: UseMediaExportProps) => {
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recordedChunksRef = useRef<BlobPart[]>([]);

    const exportCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const { images, imagesLoaded } = usePatternAssets();

    useEffect(() => {
        if (!exportCanvasRef.current) {
            exportCanvasRef.current = document.createElement('canvas');
        }
    }, []);

    const renderGridToCanvas = useCallback((includeBackground: boolean = true) => {
        const canvas = exportCanvasRef.current;
        if (!canvas || !imagesLoaded || gridData.length === 0) return false;

        if (canvas.width !== canvasWidth) canvas.width = canvasWidth;
        if (canvas.height !== canvasHeight) canvas.height = canvasHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) return false;

        drawGridToCanvas({
            ctx,
            gridData,
            images,
            settings,
            canvasWidth,
            canvasHeight,
            includeBackground
        });

        return true;
    }, [gridData, settings, canvasWidth, canvasHeight, images, imagesLoaded]);

    // Continuously draw to export canvas when recording
    useEffect(() => {
        if (isRecording) {
            renderGridToCanvas(true);
        }
    }, [gridData, isRecording, renderGridToCanvas]);

    // Handle Image Export
    const exportImage = (format: 'png' | 'jpeg') => {
        const includeBackground = format === 'jpeg';
        if (!renderGridToCanvas(includeBackground)) return;

        const canvas = exportCanvasRef.current;
        if (!canvas) return;

        const dataUrl = canvas.toDataURL(`image/${format}`, 0.95);
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `dropai-pattern-${Date.now()}.${format === 'jpeg' ? 'jpg' : 'png'}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    // Handle Video Recording Toggle
    const toggleRecording = () => {
        const canvas = exportCanvasRef.current;
        if (!canvas) return;

        if (isRecording) {
            // Stop recording
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
            }
            setIsRecording(false);
        } else {
            if (!renderGridToCanvas()) return;

            recordedChunksRef.current = [];

            // Capture stream at 60fps
            const stream = canvas.captureStream(60);

            // Try to find the best supported mimeType
            const mimeTypes = [
                'video/mp4',
                'video/webm;codecs=vp9',
                'video/webm;codecs=vp8',
                'video/webm'
            ];

            let selectedMimeType = '';
            for (const mime of mimeTypes) {
                if (MediaRecorder.isTypeSupported(mime)) {
                    selectedMimeType = mime;
                    break;
                }
            }

            if (!selectedMimeType) {
                console.error("No supported video format found for export.");
                // Fallback attempt
                selectedMimeType = 'video/webm';
            }

            try {
                const mediaRecorder = new MediaRecorder(stream, {
                    mimeType: selectedMimeType,
                    videoBitsPerSecond: 8000000, // 8 Mbps for high quality
                });

                mediaRecorder.ondataavailable = (event) => {
                    if (event.data && event.data.size > 0) {
                        recordedChunksRef.current.push(event.data);
                    }
                };

                mediaRecorder.onstop = () => {
                    const extension = selectedMimeType.includes('mp4') ? 'mp4' : 'webm';
                    const blob = new Blob(recordedChunksRef.current, { type: selectedMimeType });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `dropai-pattern-${Date.now()}.${extension}`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    recordedChunksRef.current = [];
                };

                mediaRecorderRef.current = mediaRecorder;
                mediaRecorder.start(100); // Collect data every 100ms
                setIsRecording(true);
            } catch (err) {
                console.error("Failed to start MediaRecorder:", err);
            }
        }
    };

    return { exportImage, toggleRecording, isRecording, imagesLoaded };
};
