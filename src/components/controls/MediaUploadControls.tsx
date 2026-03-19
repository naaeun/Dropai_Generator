import React, { useRef } from 'react';
import { Upload, Play, Pause, Image as ImageIcon } from 'lucide-react';
import { useMedia } from '../../contexts/MediaContext';

export const MediaUploadControls: React.FC = () => {
    const { handleMediaUpload, togglePlay, isPlaying, mediaType } = useMedia();
    const fileInputRef = useRef<HTMLInputElement>(null);

    return (
        <div className="flex gap-2">
            <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 bg-white text-black hover:bg-zinc-200 transition-colors py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-medium text-sm"
            >
                <Upload className="w-4 h-4" />
                Upload Media
            </button>
            {mediaType === 'video' && (
                <button
                    onClick={togglePlay}
                    className="w-12 h-12 bg-zinc-900 text-white hover:bg-zinc-800 transition-colors rounded-xl flex items-center justify-center flex-shrink-0"
                >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                </button>
            )}
            {mediaType === 'image' && (
                <div className="w-12 h-12 bg-zinc-900/50 text-zinc-500 rounded-xl flex items-center justify-center flex-shrink-0" title="Image loaded">
                    <ImageIcon className="w-5 h-5" />
                </div>
            )}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleMediaUpload}
                accept="video/*,image/*"
                className="hidden"
            />
        </div>
    );
};
