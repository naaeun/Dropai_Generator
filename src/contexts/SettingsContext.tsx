import React, { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { AppSettings } from '../types';

interface SettingsContextType {
    settings: AppSettings;
    updateSettings: (key: keyof AppSettings, value: number | string | boolean | AppSettings['curves']) => void;
    setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
}

const defaultSettings: AppSettings = {
    gridSize: 250,
    assetScale: 0.7,
    frameRate: 2,
    backgroundColor: '#000000',
    invertAssets: false,
    curves: {
        master: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        red: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        green: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
        blue: [{ x: 0, y: 0 }, { x: 1, y: 1 }],
    }
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [settings, setSettings] = useState<AppSettings>(defaultSettings);

    const updateSettings = (key: keyof AppSettings, value: number | string | boolean | AppSettings['curves']) => {
        setSettings(prev => ({ ...prev, [key]: value }));
    };

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, setSettings }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
};
