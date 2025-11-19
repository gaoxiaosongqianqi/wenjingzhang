import React, { useState, useCallback } from 'react';
import GlitchCanvas from './components/GlitchCanvas';
import Controls from './components/Controls';
import { GlitchParams } from './types';

const App: React.FC = () => {
  // Default image URL (abstract fluid art)
  const [imageUrl, setImageUrl] = useState<string>('https://picsum.photos/seed/fluid/1920/1080');
  
  const [params, setParams] = useState<GlitchParams>({
    interactionRadius: 0.3,
    interactionStrength: 0.5,
    breathingSpeed: 1.5,
    breathingIntensity: 1.0,
    noiseScale: 3.0,
  });

  const handleImageUpload = useCallback((file: File) => {
    const objectUrl = URL.createObjectURL(file);
    setImageUrl(objectUrl);
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      {/* The WebGL Background */}
      <GlitchCanvas imageUrl={imageUrl} params={params} />
      
      {/* UI Overlay */}
      <Controls 
        params={params} 
        setParams={setParams} 
        onImageUpload={handleImageUpload} 
      />

      {/* Info / Credits */}
      <div className="absolute bottom-6 right-6 text-right pointer-events-none z-10">
        <div className="text-white/30 text-sm font-bold tracking-widest">FLUID_ENGINE_V2</div>
        <div className="text-cyan-500/50 text-xs">INTERACTIVE_REPULSION</div>
      </div>
    </div>
  );
};

export default App;
