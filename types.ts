import * as React from 'react';

export interface GlitchParams {
  interactionRadius: number;
  interactionStrength: number;
  breathingSpeed: number;
  breathingIntensity: number;
  noiseScale: number;
}

export interface GlitchCanvasProps {
  imageUrl: string;
  params: GlitchParams;
}

export interface ControlPanelProps {
  params: GlitchParams;
  setParams: React.Dispatch<React.SetStateAction<GlitchParams>>;
  onImageUpload: (file: File) => void;
}
