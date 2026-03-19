import type { AppSettings } from '../types';

interface DrawGridToCanvasParams {
    ctx: CanvasRenderingContext2D;
    gridData: number[][];
    images: HTMLImageElement[];
    settings: AppSettings;
    canvasWidth: number;
    canvasHeight: number;
    includeBackground?: boolean;
}

export const drawGridToCanvas = ({
    ctx,
    gridData,
    images,
    settings,
    canvasWidth,
    canvasHeight,
    includeBackground = true
}: DrawGridToCanvasParams) => {
    if (gridData.length === 0) return;

    const cols = gridData[0]?.length || 1;
    const rows = gridData.length || 1;

    const cellWidth = canvasWidth / cols;
    const cellHeight = canvasHeight / rows;

    const drawRatio = settings.assetScale;
    const drawW = Math.max(1, cellWidth * drawRatio);
    const drawH = Math.max(1, cellHeight * drawRatio);

    // Clear canvas first
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    if (includeBackground) {
        ctx.fillStyle = settings.backgroundColor;
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    }

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const level = gridData[y][x];
            if (level !== -1 && level >= 0 && level <= 6) {
                const img = images[level];
                if (img) {
                    const cx = x * cellWidth + cellWidth / 2;
                    const cy = y * cellHeight + cellHeight / 2;

                    const finalX = Math.floor(cx - drawW / 2);
                    const finalY = Math.floor(cy - drawH / 2);
                    const finalW = Math.max(1, Math.ceil(drawW));
                    const finalH = Math.max(1, Math.ceil(drawH));

                    ctx.drawImage(
                        img,
                        finalX,
                        finalY,
                        finalW,
                        finalH
                    );
                }
            }
        }
    }
};
