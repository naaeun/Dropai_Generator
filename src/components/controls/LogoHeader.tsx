import React from 'react';
import DropaiLogo from '../../assets/dropai_logo.svg';

export const LogoHeader: React.FC = () => {
    return (
        <div className="flex items-center justify-center mb-3 w-full h-[96px]">
            <img
                src={DropaiLogo}
                alt="Dropai Logo"
                className="h-full max-h-[96px] w-auto object-contain"
            />
        </div>
    );
};
