import { useState, useEffect, useRef } from 'react';
import { PatternAssetUrls } from '../assets/PatternAssets';

export const usePatternAssets = () => {
    const imagesRef = useRef<HTMLImageElement[]>([]);
    const [imagesLoaded, setImagesLoaded] = useState(false);

    useEffect(() => {
        let loadedCount = 0;
        const tempImages: HTMLImageElement[] = [];

        PatternAssetUrls.forEach((url, i) => {
            const img = new Image();
            img.src = url;
            img.onload = () => {
                tempImages[i] = img;
                loadedCount++;
                if (loadedCount === PatternAssetUrls.length) {
                    imagesRef.current = tempImages;
                    setImagesLoaded(true);
                }
            };
        });
    }, []);

    return { images: imagesRef.current, imagesLoaded };
};
