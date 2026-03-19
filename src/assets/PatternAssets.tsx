import React from 'react';

import Level1 from './Level 1.svg';
import Level2 from './Level 2.svg';
import Level3 from './Level 3.svg';
import Level4 from './Level 4.svg';
import Level5 from './Level 5.svg';
import Level6 from './Level 6.svg';
import Level7 from './Level 7.svg';

// Use a CSS filter to turn the black SVGs into white (#ffffff)
const whiteFilterStyle = { filter: 'brightness(0) invert(1)' };

export const AssetLevel1 = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={Level1} alt="Level 1" {...props} style={{ ...props.style, ...whiteFilterStyle }} />
);

export const AssetLevel2 = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={Level2} alt="Level 2" {...props} style={{ ...props.style, ...whiteFilterStyle }} />
);

export const AssetLevel3 = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={Level3} alt="Level 3" {...props} style={{ ...props.style, ...whiteFilterStyle }} />
);

export const AssetLevel4 = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={Level4} alt="Level 4" {...props} style={{ ...props.style, ...whiteFilterStyle }} />
);

export const AssetLevel5 = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={Level5} alt="Level 5" {...props} style={{ ...props.style, ...whiteFilterStyle }} />
);

export const AssetLevel6 = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={Level6} alt="Level 6" {...props} style={{ ...props.style, ...whiteFilterStyle }} />
);

export const AssetLevel7 = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={Level7} alt="Level 7" {...props} style={{ ...props.style, ...whiteFilterStyle }} />
);

export const PatternAssets = [
    AssetLevel1,
    AssetLevel2,
    AssetLevel3,
    AssetLevel4,
    AssetLevel5,
    AssetLevel6,
    AssetLevel7,
];

export const PatternAssetUrls = [
    Level1,
    Level2,
    Level3,
    Level4,
    Level5,
    Level6,
    Level7,
];
