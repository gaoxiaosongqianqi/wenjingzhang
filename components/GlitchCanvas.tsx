import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { GlitchCanvasProps } from '../types';

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
uniform sampler2D uTexture;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uImageResolution;
uniform vec2 uMouse;

// Params
uniform float uInteractionRadius;
uniform float uInteractionStrength;
uniform float uBreathingSpeed;
uniform float uBreathingIntensity;
uniform float uNoiseScale;

varying vec2 vUv;

// 2D Noise
float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

float noise(in vec2 st) {
    vec2 i = floor(st);
    vec2 f = fract(st);
    float a = random(i);
    float b = random(i + vec2(1.0, 0.0));
    float c = random(i + vec2(0.0, 1.0));
    float d = random(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

void main() {
    // 1. Image Aspect Ratio Correction (Object-Fit: Cover)
    vec2 ratio = vec2(
        min((uResolution.x / uResolution.y) / (uImageResolution.x / uImageResolution.y), 1.0),
        min((uResolution.y / uResolution.x) / (uImageResolution.y / uImageResolution.x), 1.0)
    );
    vec2 baseUv = vec2(
        vUv.x * ratio.x + (1.0 - ratio.x) * 0.5,
        vUv.y * ratio.y + (1.0 - ratio.y) * 0.5
    );

    // 2. Breathing Effect (Idle State)
    // Gentle sine wave distortion based on time
    float breathNoise = noise(baseUv * uNoiseScale + uTime * uBreathingSpeed * 0.1);
    vec2 breathOffset = vec2(
        sin(baseUv.y * 10.0 + uTime * uBreathingSpeed), 
        cos(baseUv.x * 10.0 + uTime * uBreathingSpeed)
    ) * uBreathingIntensity * 0.005 * breathNoise;

    // 3. Repulsion Effect (Mouse Interaction)
    // Calculate distance from mouse to current pixel, correcting for screen aspect ratio
    float screenAspect = uResolution.x / uResolution.y;
    vec2 aspectCorrectedUv = vec2(vUv.x * screenAspect, vUv.y);
    vec2 aspectCorrectedMouse = vec2(uMouse.x * screenAspect, uMouse.y);
    
    vec2 toPixel = aspectCorrectedUv - aspectCorrectedMouse;
    float dist = length(toPixel);
    vec2 dir = normalize(toPixel); // Direction from mouse to pixel

    // Force field calculation
    float force = smoothstep(uInteractionRadius, 0.0, dist);
    
    // To "push" pixels away, we sample from a position closer to the mouse.
    // So we subtract the direction vector scaled by force.
    vec2 repulsionOffset = -dir * force * uInteractionStrength;

    // Combine offsets
    vec2 distortedUv = baseUv + breathOffset + repulsionOffset;

    // 4. Chromatic Aberration at edges of distortion
    float aberration = force * 0.02 * uInteractionStrength;
    
    float r = texture2D(uTexture, distortedUv + vec2(aberration, 0.0)).r;
    float g = texture2D(uTexture, distortedUv).g;
    float b = texture2D(uTexture, distortedUv - vec2(aberration, 0.0)).b;

    gl_FragColor = vec4(r, g, b, 1.0);
}
`;

const GlitchCanvas: React.FC<GlitchCanvasProps> = ({ imageUrl, params }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const animationFrameId = useRef<number>(0);
  const mousePosition = useRef<THREE.Vector2>(new THREE.Vector2(0.5, 0.5));
  const targetMousePosition = useRef<THREE.Vector2>(new THREE.Vector2(0.5, 0.5));

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene Setup
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Geometry & Material
    const geometry = new THREE.PlaneGeometry(2, 2);
    const textureLoader = new THREE.TextureLoader();
    const placeholder = textureLoader.load(imageUrl); // Load initial prop immediately
    placeholder.minFilter = THREE.LinearFilter;
    placeholder.magFilter = THREE.LinearFilter;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTexture: { value: placeholder },
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uImageResolution: { value: new THREE.Vector2(1920, 1080) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uInteractionRadius: { value: params.interactionRadius },
        uInteractionStrength: { value: params.interactionStrength },
        uBreathingSpeed: { value: params.breathingSpeed },
        uBreathingIntensity: { value: params.breathingIntensity },
        uNoiseScale: { value: params.noiseScale }
      }
    });

    const plane = new THREE.Mesh(geometry, material);
    scene.add(plane);
    materialRef.current = material;

    // Animation Loop
    const render = (time: number) => {
      if (materialRef.current) {
        materialRef.current.uniforms.uTime.value = time * 0.001;
        
        // Smooth Mouse Lerp
        mousePosition.current.lerp(targetMousePosition.current, 0.08);
        materialRef.current.uniforms.uMouse.value.copy(mousePosition.current);
      }
      renderer.render(scene, camera);
      animationFrameId.current = requestAnimationFrame(render);
    };
    render(0);

    // Event Handlers
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !materialRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      rendererRef.current.setSize(w, h);
      materialRef.current.uniforms.uResolution.value.set(w, h);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1.0 - (e.clientY - rect.top) / rect.height;
      targetMousePosition.current.set(x, y);
    };

    const handleTouchMove = (e: TouchEvent) => {
       if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const touch = e.touches[0];
      const x = (touch.clientX - rect.left) / rect.width;
      const y = 1.0 - (touch.clientY - rect.top) / rect.height;
      targetMousePosition.current.set(x, y);
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      cancelAnimationFrame(animationFrameId.current);
      if (containerRef.current && rendererRef.current) {
        containerRef.current.removeChild(rendererRef.current.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Update Texture
  useEffect(() => {
    if (!materialRef.current) return;
    new THREE.TextureLoader().load(imageUrl, (texture) => {
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      if (materialRef.current) {
        materialRef.current.uniforms.uTexture.value = texture;
        materialRef.current.uniforms.uImageResolution.value.set(
            texture.image.width,
            texture.image.height
        );
      }
    });
  }, [imageUrl]);

  // Update Params
  useEffect(() => {
    if (!materialRef.current) return;
    materialRef.current.uniforms.uInteractionRadius.value = params.interactionRadius;
    materialRef.current.uniforms.uInteractionStrength.value = params.interactionStrength;
    materialRef.current.uniforms.uBreathingSpeed.value = params.breathingSpeed;
    materialRef.current.uniforms.uBreathingIntensity.value = params.breathingIntensity;
    materialRef.current.uniforms.uNoiseScale.value = params.noiseScale;
  }, [params]);

  return <div ref={containerRef} className="absolute inset-0 w-full h-full z-0" />;
};

export default GlitchCanvas;
