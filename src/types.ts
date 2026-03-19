export interface Point {
    x: number;
    y: number;
}

export interface RGBCurves {
    master: Point[];
    red: Point[];
    green: Point[];
    blue: Point[];
}

export interface AppSettings {
    gridSize: number;
    assetScale: number;
    frameRate: number;
    backgroundColor: string;
    invertAssets: boolean;
    curves: RGBCurves;
}
