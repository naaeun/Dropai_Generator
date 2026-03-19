import type { Point } from '../types';

/**
 * Creates a 256-element Look-Up Table (LUT) from an array of Points.
 * Uses Monotone Cubic Spline Interpolation to ensure smooth curves that don't overshoot.
 */
export function generateLUT(points: Point[]): Uint8Array {
    const lut = new Uint8Array(256);

    if (points.length === 0) {
        for (let i = 0; i < 256; i++) lut[i] = i;
        return lut;
    }

    if (points.length === 1) {
        const val = Math.round(points[0].y * 255);
        for (let i = 0; i < 256; i++) lut[i] = Math.max(0, Math.min(255, val));
        return lut;
    }

    // Sort points by X
    const sorted = [...points].sort((a, b) => a.x - b.x);

    // If edges are not covering 0.0 or 1.0, pad them with straight lines
    if (sorted[0].x > 0) {
        sorted.unshift({ x: 0, y: sorted[0].y });
    }
    if (sorted[sorted.length - 1].x < 1) {
        sorted.push({ x: 1, y: sorted[sorted.length - 1].y });
    }

    // Monotone Cubic Spline calculation
    const n = sorted.length;
    const x = sorted.map(p => p.x);
    const y = sorted.map(p => p.y);

    const dx = new Float32Array(n - 1);
    const dy = new Float32Array(n - 1);
    const m = new Float32Array(n - 1);

    for (let i = 0; i < n - 1; i++) {
        dx[i] = x[i + 1] - x[i];
        dy[i] = y[i + 1] - y[i];
        m[i] = dx[i] === 0 ? 0 : dy[i] / dx[i];
    }

    const c1 = new Float32Array(n);
    // Boundary conditions
    c1[0] = m[0];
    c1[n - 1] = m[n - 2];

    for (let i = 1; i < n - 1; i++) {
        if (m[i - 1] * m[i] <= 0) {
            c1[i] = 0;
        } else {
            const common = dx[i - 1] + dx[i];
            c1[i] = (3 * common) / ((common + dx[i]) / m[i - 1] + (common + dx[i - 1]) / m[i]);
        }
    }

    const c2 = new Float32Array(n - 1);
    const c3 = new Float32Array(n - 1);
    for (let i = 0; i < n - 1; i++) {
        const invDx = 1.0 / dx[i];
        c2[i] = (3 * m[i] - 2 * c1[i] - c1[i + 1]) * invDx;
        c3[i] = (c1[i] + c1[i + 1] - 2 * m[i]) * invDx * invDx;
    }

    // Evaluate for 256 levels
    for (let i = 0; i < 256; i++) {
        const px = i / 255;
        let pY = 0;

        // Find applicable segment
        let segment = 0;
        for (let j = 0; j < n - 1; j++) {
            if (px >= x[j] && px <= x[j + 1]) {
                segment = j;
                break;
            }
        }

        const diff = px - x[segment];
        pY = y[segment] + c1[segment] * diff + c2[segment] * diff * diff + c3[segment] * diff * diff * diff;

        lut[i] = Math.max(0, Math.min(255, Math.round(pY * 255)));
    }

    return lut;
}
