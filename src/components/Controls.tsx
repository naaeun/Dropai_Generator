import React from 'react';
import { LogoHeader } from './controls/LogoHeader';
import { MediaUploadControls } from './controls/MediaUploadControls';
import { SettingsPanel } from './controls/SettingsPanel';
import { ExportPanel } from './controls/ExportPanel';

interface ControlsProps {
    onExportImage: (format: 'png' | 'jpeg') => void;
    onToggleRecording: () => void;
}

export const Controls: React.FC<ControlsProps> = ({
    onExportImage,
    onToggleRecording
}) => {
    return (
        <div className="w-80 bg-zinc-950 border-r border-zinc-900 flex flex-col h-full z-10 relative">
            <div className="px-6 py-4 border-b border-zinc-900 flex-shrink-0">
                <LogoHeader />
                <MediaUploadControls />
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8 custom-scrollbar">
                <SettingsPanel />

                <ExportPanel
                    onExportImage={onExportImage}
                    onToggleRecording={onToggleRecording}
                />
            </div>
        </div>
    );
};
