import React from 'react';
import { ControlPanelProps } from '../types';

const Controls: React.FC<ControlPanelProps> = ({ params, setParams, onImageUpload }) => {
  
  const handleChange = (key: keyof typeof params, value: number) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImageUpload(e.target.files[0]);
    }
  };

  return (
    <div className="absolute top-6 left-6 w-80 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-white shadow-2xl z-10 transition-opacity duration-300 hover:bg-black/60">
      <h1 className="text-2xl font-bold mb-1 bg-gradient-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent">
        Liquid Distort
      </h1>
      <p className="text-xs text-gray-400 mb-6 uppercase tracking-widest">Repulsion Field Generator</p>

      <div className="space-y-5">
        {/* Upload */}
        <div className="relative group">
            <label className="block text-xs font-bold text-gray-300 mb-2 uppercase tracking-wide">Source Image</label>
            <label className="flex items-center justify-center w-full h-12 px-4 transition bg-white/5 border-2 border-dashed border-white/20 rounded-lg appearance-none cursor-pointer hover:border-cyan-400 hover:bg-white/10 focus:outline-none">
                <span className="flex items-center space-x-2">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="font-medium text-gray-300 group-hover:text-white">Upload Image</span>
                </span>
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
            </label>
        </div>

        <div className="space-y-1 pt-2">
            <h3 className="text-xs font-bold text-gray-500 uppercase">Interaction</h3>
            <ControlSlider 
                label="Repulsion Radius" 
                value={params.interactionRadius} 
                min={0.05} max={0.5} step={0.01} 
                onChange={(v) => handleChange('interactionRadius', v)} 
            />
            <ControlSlider 
                label="Repulsion Force" 
                value={params.interactionStrength} 
                min={0} max={1.0} step={0.01} 
                onChange={(v) => handleChange('interactionStrength', v)} 
            />
        </div>

        <div className="space-y-1 pt-2">
             <h3 className="text-xs font-bold text-gray-500 uppercase">Ambience</h3>
            <ControlSlider 
                label="Breath Speed" 
                value={params.breathingSpeed} 
                min={0} max={5} step={0.1} 
                onChange={(v) => handleChange('breathingSpeed', v)} 
            />
            <ControlSlider 
                label="Breath Depth" 
                value={params.breathingIntensity} 
                min={0} max={5.0} step={0.1} 
                onChange={(v) => handleChange('breathingIntensity', v)} 
            />
             <ControlSlider 
                label="Fluid Noise" 
                value={params.noiseScale} 
                min={1} max={20} step={1} 
                onChange={(v) => handleChange('noiseScale', v)} 
            />
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-white/10 text-[10px] text-gray-500">
        Hover to push pixels. 
      </div>
    </div>
  );
};

interface SliderProps {
    label: string;
    value: number;
    min: number;
    max: number;
    step: number;
    onChange: (val: number) => void;
}

const ControlSlider: React.FC<SliderProps> = ({ label, value, min, max, step, onChange }) => (
    <div className="group">
        <div className="flex justify-between mb-1">
            <label className="text-xs font-medium text-gray-400 group-hover:text-cyan-300 transition-colors">{label}</label>
            <span className="text-xs text-gray-500 font-mono">{value.toFixed(2)}</span>
        </div>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500 hover:accent-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50"
        />
    </div>
);

export default Controls;
