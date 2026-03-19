import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import type { ReactNode } from 'react';

interface MediaContextType {
    mediaType: 'video' | 'image' | null;
    setMediaType: React.Dispatch<React.SetStateAction<'video' | 'image' | null>>;
    isPlaying: boolean;
    setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
    videoRef: React.RefObject<HTMLVideoElement | null>;
    imageRef: React.RefObject<HTMLImageElement | null>;
    handleMediaUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
    togglePlay: () => void;
}

const MediaContext = createContext<MediaContextType | undefined>(undefined);

export const MediaProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [mediaType, setMediaType] = useState<'video' | 'image' | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);

    const videoRef = useRef<HTMLVideoElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    const handleMediaUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const url = URL.createObjectURL(file);

        if (file.type.startsWith('video/')) {
            if (videoRef.current) {
                videoRef.current.src = url;
                videoRef.current.load();
            }
            setMediaType('video');
            setIsPlaying(false);
        } else if (file.type.startsWith('image/')) {
            if (imageRef.current) {
                imageRef.current.src = url;
            }
            setMediaType('image');
            setIsPlaying(false);
        }
    }, []);

    const togglePlay = useCallback(() => {
        if (mediaType === 'video' && videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
                setIsPlaying(false);
            } else {
                videoRef.current.play()
                    .then(() => setIsPlaying(true))
                    .catch((error) => console.error("Video play failed", error));
            }
        }
    }, [mediaType, isPlaying]);

    return (
        <MediaContext.Provider value={{
            mediaType, setMediaType,
            isPlaying, setIsPlaying,
            videoRef, imageRef,
            handleMediaUpload, togglePlay
        }}>
            {children}
        </MediaContext.Provider>
    );
};

export const useMedia = () => {
    const context = useContext(MediaContext);
    if (context === undefined) {
        throw new Error('useMedia must be used within a MediaProvider');
    }
    return context;
};
