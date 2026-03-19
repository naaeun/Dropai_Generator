import React from 'react';
import { CurveGraph } from './CurveGraph';
import { useSettings } from '../../contexts/SettingsContext';

export const SettingsPanel: React.FC = () => {
    const { settings, updateSettings: onChange } = useSettings();
    return (
        <div className="flex flex-col gap-8">
            <ControlSlider
                label="Grid Size"
                value={settings.gridSize}
                min={100} max={400} step={1}
                onChange={(val) => onChange('gridSize', val)}
                displayValue={`${Number((settings.gridSize / 250).toFixed(2))}`}
            />

            <div className="flex flex-col gap-4 bg-zinc-900/50 p-3 rounded-xl border border-zinc-800/50">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Color Curves</span>
                <CurveGraph
                    curves={settings.curves}
                    onChange={(curves) => onChange('curves', curves)}
                />
            </div>

            <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-medium text-zinc-300">Invert Assets</span>
                <button
                    onClick={() => onChange('invertAssets', !settings.invertAssets)}
                    className={`w-11 h-6 rounded-full transition-colors relative ${settings.invertAssets ? 'bg-[#5078FF]' : 'bg-zinc-700'
                        }`}
                    aria-label="Toggle invert assets"
                >
                    <div
                        className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${settings.invertAssets ? 'translate-x-6' : 'translate-x-1'
                            }`}
                    />
                </button>
            </div>

            <div className="flex flex-col gap-3">
                <span className="text-sm font-medium text-zinc-300">Background Color</span>
                <div className="flex gap-3">
                    <button
                        onClick={() => onChange('backgroundColor', '#000000')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all border-2 ${settings.backgroundColor === '#000000'
                            ? 'bg-black text-white border-[#5078FF]'
                            : 'bg-black text-zinc-400 border-zinc-800 hover:border-zinc-600'
                            }`}
                    >
                        Black
                    </button>
                    <button
                        onClick={() => onChange('backgroundColor', '#5078FF')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all border-2 ${settings.backgroundColor === '#5078FF'
                            ? 'bg-[#5078FF] text-white border-white'
                            : 'bg-[#5078FF] text-white/70 border-zinc-800 hover:border-zinc-400'
                            }`}
                    >
                        Dropai Blue
                    </button>
                </div>
            </div>
        </div>
    );
};

function ControlSlider({ label, value, min, max, step, onChange, displayValue }: {
    label: string; value: number; min: number; max: number; step: number;
    onChange: (val: number) => void; displayValue: string;
}) {
    return (
        <div className="flex flex-col gap-2 group">
            <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-zinc-300 transition-colors group-hover:text-zinc-100">{label}</span>
                <span className="text-xs font-mono text-[#5078FF] bg-[#5078FF]/10 px-2 py-1 rounded-md">{displayValue}</span>
            </div>
            <input
                type="range"
                min={min} max={max} step={step}
                value={value}
                onChange={(e) => onChange(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[#5078FF] hover:accent-[#5078FF]/80 transition-all outline-none"
            />
        </div>
    );
}
