import React, { useState } from 'react';
import { Download, Video } from 'lucide-react';

interface ExportPanelProps {
    onExportImage: (format: 'png' | 'jpeg') => void;
    onToggleRecording: () => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
    onExportImage,
    onToggleRecording
}) => {
    const [isRecording, setIsRecording] = useState(false);

    const handleRecordClick = () => {
        setIsRecording(!isRecording);
        onToggleRecording();
    };

    return (
        <div className="mt-auto pt-6 border-t border-zinc-900 flex flex-col gap-3">
            <span className="text-sm font-medium text-zinc-300 mb-1">Export Pattern</span>
            <div className="flex gap-2">
                <button
                    onClick={() => onExportImage('png')}
                    className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 py-2.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2 border border-zinc-800"
                >
                    <Download className="w-3.5 h-3.5" />
                    PNG
                </button>
                <button
                    onClick={() => onExportImage('jpeg')}
                    className="flex-1 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 py-2.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2 border border-zinc-800"
                >
                    <Download className="w-3.5 h-3.5" />
                    JPG
                </button>
            </div>
            <button
                onClick={handleRecordClick}
                className={`w-full py-3 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 border ${isRecording
                    ? 'bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20'
                    : 'bg-[#5078FF] hover:bg-[#5078FF]/80 text-white border-transparent'
                    }`}
            >
                {isRecording ? (
                    <>
                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                        Stop Recording
                    </>
                ) : (
                    <>
                        <Video className="w-4 h-4" />
                        Record MP4
                    </>
                )}
            </button>
        </div>
    );
};
