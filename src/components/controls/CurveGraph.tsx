import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import type { RGBCurves } from '../../types';
import { generateLUT } from '../../utils/curveUtils';

interface CurveGraphProps {
    curves: RGBCurves;
    onChange: (curves: RGBCurves) => void;
}

type Channel = 'master' | 'red' | 'green' | 'blue';

export const CurveGraph: React.FC<CurveGraphProps> = ({ curves, onChange }) => {
    const [activeChannel, setActiveChannel] = useState<Channel>('master');
    const svgRef = useRef<SVGSVGElement>(null);
    const [draggingPoint, setDraggingPoint] = useState<number | null>(null);

    const activePoints = curves[activeChannel];

    // Compute bezier path for the active channel for visualization
    const pathData = useMemo(() => {
        const lut = generateLUT(activePoints);
        let path = `M 0 ${255 - lut[0]}`;
        for (let i = 1; i < 256; i++) {
            path += ` L ${i} ${255 - lut[i]}`;
        }
        return path;
    }, [activePoints]);

    const getSVGCoords = (e: React.PointerEvent | PointerEvent) => {
        if (!svgRef.current) return { x: 0, y: 0 };
        const rect = svgRef.current.getBoundingClientRect();
        // SVG is rendered as 255x255 viewbox
        let x = ((e.clientX - rect.left) / rect.width) * 255;
        let y = ((e.clientY - rect.top) / rect.height) * 255;

        x = Math.max(0, Math.min(255, x));
        y = Math.max(0, Math.min(255, y));

        return { x: x / 255, y: 1.0 - (y / 255) };
    };

    const handlePointerDown = (e: React.PointerEvent, index: number) => {
        e.stopPropagation();
        setDraggingPoint(index);
    };

    const handleSvgPointerDown = (e: React.PointerEvent) => {
        // Add new point
        const { x, y } = getSVGCoords(e);
        const newPoints = [...activePoints, { x, y }].sort((a, b) => a.x - b.x);

        const newIndex = newPoints.findIndex(p => p.x === x && p.y === y);

        onChange({ ...curves, [activeChannel]: newPoints });
        setDraggingPoint(newIndex);
    };

    const handlePointerMove = useCallback((e: PointerEvent) => {
        if (draggingPoint === null) return;

        const { x, y } = getSVGCoords(e);
        const currentPts = [...activePoints];

        // Cannot drag endpoints off X edges
        let newX = x;
        if (draggingPoint === 0) newX = 0;
        else if (draggingPoint === currentPts.length - 1) newX = 1;

        currentPts[draggingPoint] = { x: newX, y };

        // If sorting changes order, update dragging index
        const sortedPts = [...currentPts].sort((a, b) => a.x - b.x);
        const newIndex = sortedPts.findIndex(p => p.x === newX && p.y === y);

        if (newIndex !== draggingPoint) {
            setDraggingPoint(newIndex);
        }

        onChange({ ...curves, [activeChannel]: sortedPts });
    }, [draggingPoint, activePoints, curves, activeChannel, onChange]);

    const handlePointerUp = useCallback(() => {
        setDraggingPoint(null);
    }, []);

    const handleDoubleClick = (e: React.MouseEvent, index: number) => {
        e.stopPropagation();
        // Prevent deleting boundary points
        if (index === 0 || index === activePoints.length - 1) return;

        const newPoints = [...activePoints];
        newPoints.splice(index, 1);
        onChange({ ...curves, [activeChannel]: newPoints });
    };

    useEffect(() => {
        if (draggingPoint !== null) {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
        }
        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [draggingPoint, handlePointerMove, handlePointerUp]);

    const getChannelColor = (channel: Channel) => {
        switch (channel) {
            case 'master': return 'rgb(255, 255, 255)';
            case 'red': return 'rgb(239, 68, 68)';
            case 'green': return 'rgb(34, 197, 94)';
            case 'blue': return 'rgb(59, 130, 246)';
        }
    };

    return (
        <div className="flex flex-col gap-2 bg-[#2d2d2d] rounded-md border border-[#1b1b1b] p-3 w-full shadow-lg">
            <div className="flex items-center justify-between border-b border-[#1b1b1b] pb-2 mb-1">
                <span className="text-xs font-semibold text-[#b8b8b8]">RGB Curves</span>
            </div>

            <div className="flex gap-1 mb-2">
                {(['master', 'red', 'green', 'blue'] as Channel[]).map((c) => (
                    <button
                        key={c}
                        onClick={() => setActiveChannel(c)}
                        className={`px-3 py-1 rounded text-xs font-medium transition-colors border ${activeChannel === c
                            ? 'bg-[#3e5e9d] text-white border-transparent'
                            : 'bg-[#3b3b3b] text-[#909090] border-[#1f1f1f] hover:bg-[#4d4d4d]'
                            }`}
                    >
                        {c === 'master' ? 'C' : c.charAt(0).toUpperCase()}
                    </button>
                ))}
            </div>

            <div className="relative w-full aspect-square border border-[#1a1a1a] bg-[#3a3a3a] rounded cursor-crosshair overflow-hidden touch-none"
                onPointerDown={handleSvgPointerDown}>
                <svg
                    ref={svgRef}
                    viewBox="0 0 255 255"
                    className="w-full h-full"
                    preserveAspectRatio="none"
                >
                    {/* Grid Lines */}
                    {[1, 2, 3].map((i) => (
                        <React.Fragment key={i}>
                            <line x1={i * 63.75} y1="0" x2={i * 63.75} y2="255" stroke="#4a4a4a" strokeWidth="1" />
                            <line x1="0" y1={i * 63.75} x2="255" y2={i * 63.75} stroke="#4a4a4a" strokeWidth="1" />
                        </React.Fragment>
                    ))}

                    {/* Spline Path */}
                    <path
                        d={pathData}
                        fill="none"
                        stroke={getChannelColor(activeChannel)}
                        strokeWidth="2"
                    />

                    {/* Draggable Points */}
                    {activePoints.map((pt, i) => (
                        <circle
                            key={i}
                            cx={pt.x * 255}
                            cy={(1 - pt.y) * 255}
                            r={i === draggingPoint ? 6 : 4}
                            fill={i === draggingPoint ? '#ffffff' : getChannelColor(activeChannel)}
                            stroke="#1a1a1a"
                            strokeWidth="1.5"
                            className="cursor-pointer"
                            onPointerDown={(e) => handlePointerDown(e, i)}
                            onDoubleClick={(e) => handleDoubleClick(e, i)}
                        />
                    ))}
                </svg>
            </div>
            <p className="text-[10px] text-[#787878] text-center mt-1">Double-click point to remove</p>
        </div>
    );
};
