import React, { useEffect, useRef } from 'react';
import type { AppSettings } from '../types';
import { usePatternAssets } from '../hooks/usePatternAssets';
import { drawGridToCanvas } from '../utils/canvasUtils';

interface PatternGridProps {
    gridData: number[][];
    settings: AppSettings;
}

export const PatternGrid: React.FC<PatternGridProps> = ({ gridData, settings }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const { images, imagesLoaded } = usePatternAssets();

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container || !imagesLoaded || gridData.length === 0) return;

        const cols = gridData[0]?.length || 1;
        const rows = gridData.length || 1;

        const rect = container.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        if (canvas.width !== rect.width * dpr || canvas.height !== Math.floor(rect.width * (rows / cols)) * dpr) {
            canvas.width = rect.width * dpr;
            canvas.height = rect.width * (rows / cols) * dpr;
            canvas.style.width = `${rect.width}px`;
            canvas.style.height = `${canvas.height / dpr}px`;
        }

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        drawGridToCanvas({
            ctx,
            gridData,
            images,
            settings,
            canvasWidth: canvas.width,
            canvasHeight: canvas.height,
            includeBackground: false // Handle background outside or via CSS
        });
    }, [gridData, settings, images, imagesLoaded]);

    return (
        <div
            ref={containerRef}
            className="w-full h-full flex items-center justify-center p-4 lg:p-8"
        >
            <canvas
                ref={canvasRef}
                style={{
                    maxHeight: '100%',
                    maxWidth: '100%',
                    objectFit: 'contain',
                    backgroundColor: settings.backgroundColor
                }}
            />
        </div>
    );
};
