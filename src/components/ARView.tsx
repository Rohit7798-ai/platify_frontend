import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  X,
  Camera,
  RotateCw,
  Sun,
  Maximize2,
  Download,
  Grid,
  Sparkles,
  Layers,
  Image as ImageIcon,
  Check,
  AlertCircle,
  HelpCircle,
  Sliders,
  Upload
} from 'lucide-react';

export interface ARPlant {
  id: string;
  name: string;
  botanicalName: string;
  lightNeed: 'Low' | 'Medium' | 'Bright Indirect' | 'Direct';
  minLux: number;
  maxLux: number;
  svgType: 'monstera' | 'snake' | 'fiddle' | 'pothos' | 'peacelily' | 'aloe' | 'calathea' | 'zz';
  accentColor: string;
}

export interface ARPot {
  id: string;
  name: string;
  color: string;
  borderColor: string;
  texture: 'ceramic' | 'terracotta' | 'charcoal' | 'rattan' | 'gold';
}

interface ARViewProps {
  onBack: () => void;
  initialPlantName?: string;
}

// High Quality Plant SVGs rendered as clean vectors so they never fail to load
const PlantSvgRenderer: React.FC<{ type: string; scale?: number }> = ({ type }) => {
  switch (type) {
    case 'monstera':
      return (
        <svg viewBox="0 0 200 240" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* Stems */}
            <path d="M100,200 Q95,150 70,100" fill="none" stroke="#2D5A27" strokeWidth="6" strokeLinecap="round" />
            <path d="M100,200 Q105,140 130,90" fill="none" stroke="#2D5A27" strokeWidth="6" strokeLinecap="round" />
            <path d="M100,200 Q98,120 90,60" fill="none" stroke="#20431C" strokeWidth="7" strokeLinecap="round" />
            <path d="M100,200 Q80,160 40,130" fill="none" stroke="#3A6B32" strokeWidth="5" strokeLinecap="round" />
            <path d="M100,200 Q120,160 160,120" fill="none" stroke="#3A6B32" strokeWidth="5" strokeLinecap="round" />

            {/* Left Main Leaf */}
            <path
              d="M70,100 C30,80 10,40 50,20 C80,5 100,40 70,100 Z"
              fill="url(#monsteraGrad1)"
            />
            {/* Fenestrations (Holes) */}
            <ellipse cx="45" cy="50" rx="6" ry="16" fill="#121A15" opacity="0.15" transform="rotate(-20 45 50)" />
            <ellipse cx="60" cy="35" rx="5" ry="12" fill="#121A15" opacity="0.15" transform="rotate(-10 60 35)" />

            {/* Right Main Leaf */}
            <path
              d="M130,90 C170,70 190,30 150,10 C120,-5 100,30 130,90 Z"
              fill="url(#monsteraGrad2)"
            />
            <ellipse cx="155" cy="40" rx="6" ry="18" fill="#121A15" opacity="0.15" transform="rotate(20 155 40)" />
            <ellipse cx="140" cy="25" rx="5" ry="12" fill="#121A15" opacity="0.15" transform="rotate(10 140 25)" />

            {/* Top Giant Leaf */}
            <path
              d="M90,60 C40,30 50,-30 90,-40 C130,-30 140,30 90,60 Z"
              fill="url(#monsteraGradTop)"
            />
            {/* Fenestrations top leaf */}
            <path d="M70,-10 Q80,-5 75,10" stroke="#121A15" strokeWidth="4" opacity="0.2" fill="none" strokeLinecap="round" />
            <path d="M110,-10 Q100,-5 105,10" stroke="#121A15" strokeWidth="4" opacity="0.2" fill="none" strokeLinecap="round" />
            <path d="M60,15 Q75,18 70,30" stroke="#121A15" strokeWidth="4" opacity="0.2" fill="none" strokeLinecap="round" />
            <path d="M120,15 Q105,18 110,30" stroke="#121A15" strokeWidth="4" opacity="0.2" fill="none" strokeLinecap="round" />

            {/* Smaller Lower Leaves */}
            <path d="M40,130 C10,120 10,90 35,80 C60,70 60,110 40,130 Z" fill="#2D5A27" />
            <path d="M160,120 C190,110 190,80 165,70 C140,60 140,100 160,120 Z" fill="#3A6B32" />
          </g>

          <defs>
            <linearGradient id="monsteraGrad1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#43803B" />
              <stop offset="100%" stopColor="#1E3E1A" />
            </linearGradient>
            <linearGradient id="monsteraGrad2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4E9345" />
              <stop offset="100%" stopColor="#23471F" />
            </linearGradient>
            <linearGradient id="monsteraGradTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5BB351" />
              <stop offset="100%" stopColor="#234A20" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'snake':
      return (
        <svg viewBox="0 0 160 240" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* Center Tall Leaf */}
            <path d="M80,200 Q75,100 80,-30 Q85,100 80,200 Z" fill="url(#snakeGrad1)" stroke="#81C784" strokeWidth="2" />
            {/* Yellow Variegated Edges */}
            <path d="M80,-30 Q85,100 80,200" stroke="#FBC02D" strokeWidth="4" fill="none" />
            <path d="M80,-30 Q75,100 80,200" stroke="#FBC02D" strokeWidth="4" fill="none" />

            {/* Left Leaf 1 */}
            <path d="M80,200 Q50,110 45,10 Q65,110 80,200 Z" fill="url(#snakeGrad2)" />
            <path d="M45,10 Q50,110 80,200" stroke="#FBC02D" strokeWidth="3" fill="none" />

            {/* Right Leaf 1 */}
            <path d="M80,200 Q110,110 115,15 Q95,110 80,200 Z" fill="url(#snakeGrad2)" />
            <path d="M115,15 Q110,110 80,200" stroke="#FBC02D" strokeWidth="3" fill="none" />

            {/* Outer Short Leaves */}
            <path d="M80,200 Q30,140 25,60 Q50,140 80,200 Z" fill="url(#snakeGrad3)" />
            <path d="M80,200 Q130,140 135,65 Q110,140 80,200 Z" fill="url(#snakeGrad3)" />
          </g>

          <defs>
            <linearGradient id="snakeGrad1" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1B432C" />
              <stop offset="30%" stopColor="#2E6B47" />
              <stop offset="70%" stopColor="#1B432C" />
              <stop offset="100%" stopColor="#2E6B47" />
            </linearGradient>
            <linearGradient id="snakeGrad2" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#143622" />
              <stop offset="100%" stopColor="#275C3B" />
            </linearGradient>
            <linearGradient id="snakeGrad3" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#0F2B1B" />
              <stop offset="100%" stopColor="#1F4A2F" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'fiddle':
      return (
        <svg viewBox="0 0 180 250" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* Trunk */}
            <path d="M90,210 L90,-10" stroke="#5D4037" strokeWidth="10" strokeLinecap="round" />

            {/* Fiddle Violin Leaves */}
            {/* Top Leaf */}
            <path d="M90,0 C60,-20 50,30 90,40 C130,30 120,-20 90,0 Z" fill="url(#fiddleGradTop)" />
            {/* Middle Left Leaf */}
            <path d="M90,60 C40,30 20,90 85,110 C90,110 90,60 90,60 Z" fill="url(#fiddleGradLeft)" />
            {/* Middle Right Leaf */}
            <path d="M90,70 C140,40 160,100 95,120 C90,120 90,70 90,70 Z" fill="url(#fiddleGradRight)" />
            {/* Lower Left Leaf */}
            <path d="M90,130 C30,100 10,160 85,175 C90,175 90,130 90,130 Z" fill="url(#fiddleGradLeft)" />
            {/* Lower Right Leaf */}
            <path d="M90,140 C150,110 170,170 95,185 C90,185 90,140 90,140 Z" fill="url(#fiddleGradRight)" />
          </g>

          <defs>
            <linearGradient id="fiddleGradTop" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4CAF50" />
              <stop offset="100%" stopColor="#1B5E20" />
            </linearGradient>
            <linearGradient id="fiddleGradLeft" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#388E3C" />
              <stop offset="100%" stopColor="#1B431E" />
            </linearGradient>
            <linearGradient id="fiddleGradRight" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#43A047" />
              <stop offset="100%" stopColor="#1E4620" />
            </linearGradient>
          </defs>
        </svg>
      );

    case 'pothos':
      return (
        <svg viewBox="0 0 180 200" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* Cascading Vine Stems */}
            <path d="M90,160 Q50,120 30,180" fill="none" stroke="#2E7D32" strokeWidth="4" />
            <path d="M90,160 Q130,120 150,190" fill="none" stroke="#2E7D32" strokeWidth="4" />
            <path d="M90,160 Q90,90 80,40" fill="none" stroke="#2E7D32" strokeWidth="5" />

            {/* Heart Leaves */}
            <path d="M80,40 C50,20 40,60 80,80 C120,60 110,20 80,40 Z" fill="#66BB6A" />
            <path d="M50,100 C20,80 10,120 50,135 C90,120 80,80 50,100 Z" fill="#4CAF50" />
            <path d="M130,100 C100,80 90,120 130,135 C170,120 160,80 130,100 Z" fill="#81C784" />
            <path d="M30,180 C10,165 5,190 30,200 C55,190 50,165 30,180 Z" fill="#388E3C" />
            <path d="M150,190 C130,175 125,200 150,210 C175,200 170,175 150,190 Z" fill="#43A047" />
          </g>
        </svg>
      );

    case 'peacelily':
      return (
        <svg viewBox="0 0 180 230" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* White Spathe Bloom Stems */}
            <path d="M90,190 Q85,100 80,20" fill="none" stroke="#33691E" strokeWidth="4" />
            <path d="M90,190 Q110,120 120,40" fill="none" stroke="#33691E" strokeWidth="4" />

            {/* White Spathe Flowers */}
            <path d="M80,20 C60,-10 100,-10 80,20 Z" fill="#FFFFFF" stroke="#E0E0E0" strokeWidth="1" />
            <ellipse cx="80" cy="10" rx="3" ry="12" fill="#FFF59D" />

            <path d="M120,40 C105,15 135,15 120,40 Z" fill="#FAFAFA" stroke="#E0E0E0" strokeWidth="1" />
            <ellipse cx="120" cy="30" rx="2.5" ry="10" fill="#FFF59D" />

            {/* Dark Green Leaves */}
            <path d="M90,190 C30,140 10,70 60,60 C90,55 90,150 90,190 Z" fill="#1B5E20" />
            <path d="M90,190 C150,140 170,70 120,60 C90,55 90,150 90,190 Z" fill="#2E7D32" />
            <path d="M90,190 C50,160 30,110 70,100 C95,95 90,160 90,190 Z" fill="#388E3C" />
          </g>
        </svg>
      );

    case 'aloe':
      return (
        <svg viewBox="0 0 180 200" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* Rosette Fleshy Leaves */}
            <path d="M90,180 Q85,80 90,-10 Q105,80 90,180 Z" fill="#4CAF50" stroke="#81C784" strokeWidth="1" />
            <path d="M90,180 Q50,100 20,40 Q65,110 90,180 Z" fill="#388E3C" />
            <path d="M90,180 Q130,100 160,40 Q115,110 90,180 Z" fill="#43A047" />
            <path d="M90,180 Q30,130 0,90 Q45,130 90,180 Z" fill="#2E7D32" />
            <path d="M90,180 Q150,130 180,90 Q135,130 90,180 Z" fill="#388E3C" />
          </g>
        </svg>
      );

    case 'calathea':
      return (
        <svg viewBox="0 0 180 210" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* Striped Silver/Green Round Leaves */}
            <ellipse cx="90" cy="60" rx="55" ry="45" fill="url(#calatheaGrad)" />
            <path d="M90,15 Q90,105 90,180" stroke="#1B5E20" strokeWidth="4" fill="none" />
            {/* Stripes */}
            <path d="M90,30 Q60,40 40,55" stroke="#A5D6A7" strokeWidth="4" fill="none" opacity="0.8" />
            <path d="M90,30 Q120,40 140,55" stroke="#A5D6A7" strokeWidth="4" fill="none" opacity="0.8" />
            <path d="M90,60 Q55,70 45,85" stroke="#A5D6A7" strokeWidth="4" fill="none" opacity="0.8" />
            <path d="M90,60 Q125,70 135,85" stroke="#A5D6A7" strokeWidth="4" fill="none" opacity="0.8" />
          </g>
          <defs>
            <radialGradient id="calatheaGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#2E7D32" />
              <stop offset="70%" stopColor="#1B5E20" />
              <stop offset="100%" stopColor="#0D3311" />
            </radialGradient>
          </defs>
        </svg>
      );

    default: // ZZ Plant
      return (
        <svg viewBox="0 0 180 230" className="w-full h-full drop-shadow-xl overflow-visible">
          <g>
            {/* Glossy Feathered Stems */}
            <path d="M90,200 Q70,110 50,10" stroke="#1B5E20" strokeWidth="6" fill="none" strokeLinecap="round" />
            <path d="M90,200 Q110,110 130,10" stroke="#1B5E20" strokeWidth="6" fill="none" strokeLinecap="round" />

            {/* Glossy Leaves Left Stem */}
            <ellipse cx="40" cy="25" rx="12" ry="7" fill="#43A047" transform="rotate(-30 40 25)" />
            <ellipse cx="50" cy="55" rx="14" ry="8" fill="#2E7D32" transform="rotate(-25 50 55)" />
            <ellipse cx="60" cy="90" rx="16" ry="9" fill="#1B5E20" transform="rotate(-20 60 90)" />

            {/* Glossy Leaves Right Stem */}
            <ellipse cx="140" cy="25" rx="12" ry="7" fill="#43A047" transform="rotate(30 140 25)" />
            <ellipse cx="130" cy="55" rx="14" ry="8" fill="#2E7D32" transform="rotate(25 130 55)" />
            <ellipse cx="120" cy="90" rx="16" ry="9" fill="#1B5E20" transform="rotate(20 120 90)" />
          </g>
        </svg>
      );
  }
};

// Pot SVG Component
const PotSvgRenderer: React.FC<{ pot: ARPot }> = ({ pot }) => {
  return (
    <div className="w-full h-24 relative flex justify-center items-end">
      <svg viewBox="0 0 160 100" className="w-40 h-24 drop-shadow-2xl">
        {/* Pot Body */}
        <path
          d="M20,10 L140,10 L125,90 Q120,98 80,98 Q40,98 35,90 Z"
          fill={pot.color}
          stroke={pot.borderColor}
          strokeWidth="2"
        />
        {/* Rim Highlight */}
        <ellipse cx="80" cy="10" rx="60" ry="8" fill={pot.borderColor} opacity="0.3" />

        {/* Texture detail */}
        {pot.texture === 'rattan' && (
          <path d="M25,25 L135,25 M30,45 L130,45 M33,65 L127,65" stroke="rgba(0,0,0,0.15)" strokeWidth="3" strokeDasharray="6 4" />
        )}
        {pot.texture === 'gold' && (
          <linearGradient id="goldGleam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFE082" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFF9C4" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFE082" stopOpacity="0" />
          </linearGradient>
        )}
        {pot.texture === 'gold' && (
          <path d="M20,10 L140,10 L125,90 Q120,98 80,98 Q40,98 35,90 Z" fill="url(#goldGleam)" />
        )}
      </svg>
    </div>
  );
};

export const AR_PLANTS: ARPlant[] = [
  { id: 'monstera', name: 'Monstera Deliciosa', botanicalName: 'Swiss Cheese Plant', lightNeed: 'Bright Indirect', minLux: 1000, maxLux: 2500, svgType: 'monstera', accentColor: '#4CAF50' },
  { id: 'snake', name: 'Snake Plant', botanicalName: 'Sansevieria Trifasciata', lightNeed: 'Low', minLux: 300, maxLux: 2000, svgType: 'snake', accentColor: '#81C784' },
  { id: 'fiddle', name: 'Fiddle Leaf Fig', botanicalName: 'Ficus Lyrata', lightNeed: 'Bright Indirect', minLux: 1500, maxLux: 3000, svgType: 'fiddle', accentColor: '#2E7D32' },
  { id: 'pothos', name: 'Golden Pothos', botanicalName: 'Epipremnum Aureum', lightNeed: 'Medium', minLux: 500, maxLux: 1800, svgType: 'pothos', accentColor: '#66BB6A' },
  { id: 'peacelily', name: 'Peace Lily', botanicalName: 'Spathiphyllum', lightNeed: 'Medium', minLux: 400, maxLux: 1500, svgType: 'peacelily', accentColor: '#A5D6A7' },
  { id: 'aloe', name: 'Aloe Vera', botanicalName: 'Aloe Barbadensis', lightNeed: 'Direct', minLux: 2000, maxLux: 5000, svgType: 'aloe', accentColor: '#81C784' },
  { id: 'calathea', name: 'Calathea Orbifolia', botanicalName: 'Prayer Plant', lightNeed: 'Medium', minLux: 600, maxLux: 1600, svgType: 'calathea', accentColor: '#388E3C' },
  { id: 'zz', name: 'ZZ Plant', botanicalName: 'Zamioculcas Zamiifolia', lightNeed: 'Low', minLux: 250, maxLux: 1200, svgType: 'zz', accentColor: '#1B5E20' },
];

export const AR_POTS: ARPot[] = [
  { id: 'ceramic', name: 'Ceramic White', color: '#F5F5F7', borderColor: '#E5E5EA', texture: 'ceramic' },
  { id: 'terracotta', name: 'Terracotta', color: '#D87D56', borderColor: '#B85C37', texture: 'terracotta' },
  { id: 'charcoal', name: 'Matte Charcoal', color: '#2C3531', borderColor: '#111614', texture: 'charcoal' },
  { id: 'rattan', name: 'Woven Rattan', color: '#C8A261', borderColor: '#A27B38', texture: 'rattan' },
  { id: 'gold', name: 'Brushed Brass', color: '#E5C158', borderColor: '#B8932C', texture: 'gold' },
];

export const ROOM_PRESETS = [
  { id: 'living', name: 'Bright Living Room', url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80' },
  { id: 'window', name: 'Sunlit Window Sill', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=1200&q=80' },
  { id: 'desk', name: 'Minimalist Desk', url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?w=1200&q=80' },
  { id: 'bedroom', name: 'Cozy Bedroom Corner', url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80' },
];

const ARView: React.FC<ARViewProps> = ({ onBack, initialPlantName }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Core State
  const [useCamera, setUseCamera] = useState(true);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedRoom, setSelectedRoom] = useState(ROOM_PRESETS[0].url);
  const [customRoomUrl, setCustomRoomUrl] = useState<string | null>(null);

  // Plant & Pot Selection
  const [selectedPlant, setSelectedPlant] = useState<ARPlant>(() => {
    if (initialPlantName) {
      const match = AR_PLANTS.find(p => p.name.toLowerCase().includes(initialPlantName.toLowerCase()));
      if (match) return match;
    }
    return AR_PLANTS[0];
  });
  const [selectedPot, setSelectedPot] = useState<ARPot>(AR_POTS[0]);

  // Position & Transformations
  const [position, setPosition] = useState({ x: 50, y: 65 }); // Percentage coords
  const [scale, setScale] = useState(1.0);
  const [rotation, setRotation] = useState(0); // Degrees -180 to 180
  const [shadowOpacity, setShadowOpacity] = useState(0.4);

  // Gesture Tracking
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; posX: number; posY: number }>({ x: 0, y: 0, posX: 50, posY: 65 });
  const touchDistanceRef = useRef<number | null>(null);

  // Toggles & Analytics
  const [showGrid, setShowGrid] = useState(true);
  const [isLocked, setIsLocked] = useState(false);
  const [activeTab, setActiveTab] = useState<'plants' | 'pots' | 'room' | 'controls'>('plants');
  const [estimatedLux, setEstimatedLux] = useState<number>(1450);
  const [lightMatchStatus, setLightMatchStatus] = useState<'good' | 'low' | 'high'>('good');
  const [snapshotTaken, setSnapshotTaken] = useState(false);

  // Stop Camera helper
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const videoStream = videoRef.current.srcObject as MediaStream;
      videoStream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  }, []);

  // Initialize Camera
  useEffect(() => {
    let isMounted = true;

    if (!useCamera) {
      stopCamera();
      return;
    }

    const startCamera = async () => {
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
        });

        if (!isMounted) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err: any) {
        if (isMounted) {
          console.warn("AR Camera unavailable, falling back to Room Presets mode:", err);
          setCameraError("Camera unavailable. Using room simulator mode.");
          setUseCamera(false);
        }
      }
    };

    startCamera();

    return () => {
      isMounted = false;
      stopCamera();
    };
  }, [useCamera, stopCamera]);

  // Real-time Light Estimator Sampling
  useEffect(() => {
    const interval = setInterval(() => {
      if (useCamera && videoRef.current && videoRef.current.readyState === 4) {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = 64;
          canvas.height = 64;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(videoRef.current, 0, 0, 64, 64);
            const data = ctx.getImageData(0, 0, 64, 64).data;
            let totalLuminance = 0;
            for (let i = 0; i < data.length; i += 4) {
              const r = data[i];
              const g = data[i + 1];
              const b = data[i + 2];
              totalLuminance += 0.2126 * r + 0.7152 * g + 0.0722 * b;
            }
            const avg = totalLuminance / (64 * 64);
            // Map 0-255 luminance to ~100-3500 Lux estimation
            const lux = Math.round((avg / 255) * 3200 + 200);
            setEstimatedLux(lux);
          }
        } catch (e) {
          // ignore CORS canvas errors on static images
        }
      } else {
        // Simulated room brightness
        setEstimatedLux(1550);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [useCamera]);

  // Evaluate Light Compatibility
  useEffect(() => {
    if (estimatedLux < selectedPlant.minLux) {
      setLightMatchStatus('low');
    } else if (estimatedLux > selectedPlant.maxLux) {
      setLightMatchStatus('high');
    } else {
      setLightMatchStatus('good');
    }
  }, [estimatedLux, selectedPlant]);

  // Pointer Interaction Handlers (Mouse & Touch)
  const handlePointerDown = (e: React.PointerEvent) => {
    if (isLocked) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      posX: position.x,
      posY: position.y
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || isLocked) return;
    const deltaX = ((e.clientX - dragStartRef.current.x) / window.innerWidth) * 100;
    const deltaY = ((e.clientY - dragStartRef.current.y) / window.innerHeight) * 100;

    const newX = Math.max(10, Math.min(90, dragStartRef.current.posX + deltaX));
    const newY = Math.max(20, Math.min(90, dragStartRef.current.posY + deltaY));

    setPosition({ x: newX, y: newY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch (err) {
      // ignore
    }
  };

  // Wheel Zoom for desktop
  const handleWheel = (e: React.WheelEvent) => {
    if (isLocked) return;
    e.preventDefault();
    setScale(prev => {
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      return Math.max(0.4, Math.min(2.5, prev + delta));
    });
  };

  // Touch Pinch Gestures for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      touchDistanceRef.current = dist;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchDistanceRef.current !== null && !isLocked) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const delta = (dist - touchDistanceRef.current) * 0.005;
      setScale(prev => Math.max(0.4, Math.min(2.5, prev + delta)));
      touchDistanceRef.current = dist;
    }
  };

  // Custom Image Room Upload
  const handleCustomRoomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setCustomRoomUrl(event.target.result as string);
          setUseCamera(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Capture Snapshot
  const handleTakeSnapshot = () => {
    setSnapshotTaken(true);
    setTimeout(() => setSnapshotTaken(false), 2000);

    // Create a temporary canvas download
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw background
    const bgImg = new Image();
    bgImg.crossOrigin = 'anonymous';
    bgImg.src = customRoomUrl || (useCamera ? ROOM_PRESETS[0].url : selectedRoom);
    bgImg.onload = () => {
      ctx.drawImage(bgImg, 0, 0, 1080, 1920);

      // Draw watermark badge
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.roundRect(40, 1800, 420, 70, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(`🌿 Plantify AR • ${selectedPlant.name}`, 60, 1845);

      // Trigger download
      const link = document.createElement('a');
      link.download = `plantify-ar-${selectedPlant.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black flex flex-col select-none overflow-hidden font-sans"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleCustomRoomUpload}
      />

      {/* Hidden Canvas for operations */}
      <canvas ref={canvasRef} className="hidden" />

      {/* BACKGROUND LAYER: Live Camera or Room Preset */}
      {useCamera ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <img
          src={customRoomUrl || selectedRoom}
          alt="Room Background"
          className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500"
        />
      )}

      {/* Light Gradient Overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80 pointer-events-none" />

      {/* SURFACE GRID & PLACEMENT RETICLE */}
      {showGrid && (
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          {/* Simulated Perspective Floor Mesh */}
          <div
            className="absolute w-[120vw] h-[60vh] bottom-0 opacity-25 border-t border-emerald-400/40"
            style={{
              backgroundImage: `linear-gradient(to right, rgba(16, 185, 129, 0.2) 1px, transparent 1px),
                                linear-gradient(to bottom, rgba(16, 185, 129, 0.2) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
              transform: 'perspective(500px) rotateX(60deg)',
              transformOrigin: 'bottom center'
            }}
          />

          {/* Interactive Placement Target Circle */}
          <div
            className="absolute transition-all duration-100 ease-out flex items-center justify-center pointer-events-none"
            style={{
              left: `${position.x}%`,
              top: `${position.y}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div className="size-48 rounded-full border-2 border-dashed border-emerald-400/60 animate-spin-slow flex items-center justify-center">
              <div className="size-32 rounded-full border border-emerald-300/40" />
            </div>
            <div className="absolute size-3 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
          </div>
        </div>
      )}

      {/* PLANT & POT OVERLAY LAYER */}
      <div
        className={`absolute inset-0 z-20 cursor-grab ${isDragging ? 'cursor-grabbing' : ''}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div
          className="absolute origin-bottom transition-transform duration-75 flex flex-col items-center group"
          style={{
            left: `${position.x}%`,
            top: `${position.y}%`,
            transform: `translate(-50%, -100%) scale(${scale}) rotate(${rotation}deg)`,
            width: '220px',
          }}
        >
          {/* Floor Shadow */}
          <div
            className="absolute bottom-1 w-44 h-8 rounded-full bg-black blur-md transition-opacity pointer-events-none"
            style={{ opacity: shadowOpacity }}
          />

          {/* Plant Graphic */}
          <div className="w-full h-56 relative z-10 flex items-end justify-center pointer-events-none">
            <PlantSvgRenderer type={selectedPlant.svgType} />
          </div>

          {/* Pot Graphic */}
          <div className="w-full relative z-20 -mt-6 pointer-events-none">
            <PotSvgRenderer pot={selectedPot} />
          </div>

          {/* Quick Floating Name Tooltip */}
          <div className="mt-2 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-semibold border border-white/20 shadow-lg flex items-center gap-1.5 opacity-90 group-hover:opacity-100 transition-opacity">
            <span className="size-2 rounded-full" style={{ backgroundColor: selectedPlant.accentColor }} />
            {selectedPlant.name}
          </div>
        </div>
      </div>

      {/* TOP HEADER CONTROLS BAR */}
      <div className="relative z-30 p-4 flex items-center justify-between">
        {/* Back Button */}
        <button
          onClick={onBack}
          className="size-11 rounded-full bg-black/50 hover:bg-black/70 text-white backdrop-blur-xl border border-white/10 flex items-center justify-center active:scale-95 transition-all shadow-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Live Room Light Compatibility Badge */}
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-xl px-3.5 py-1.5 rounded-full border border-white/10 shadow-md">
          <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-white flex items-center gap-1">
              ~{estimatedLux} Lux
              {lightMatchStatus === 'good' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
              {lightMatchStatus === 'low' && <AlertCircle className="w-3.5 h-3.5 text-amber-400" />}
            </span>
            <span className="text-[9px] text-gray-300">
              {lightMatchStatus === 'good' && 'Ideal Light Level'}
              {lightMatchStatus === 'low' && 'Too Dark for Plant'}
              {lightMatchStatus === 'high' && 'Direct Sun Warning'}
            </span>
          </div>
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Surface Grid Toggle */}
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`size-11 rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center active:scale-95 transition-all shadow-md ${
              showGrid ? 'bg-emerald-500/80 text-white' : 'bg-black/50 text-gray-300'
            }`}
            title="Toggle Floor Grid"
          >
            <Grid className="w-5 h-5" />
          </button>

          {/* Camera / Room Mode Switch */}
          <button
            onClick={() => setUseCamera(!useCamera)}
            className={`size-11 rounded-full backdrop-blur-xl border border-white/10 flex items-center justify-center active:scale-95 transition-all shadow-md ${
              useCamera ? 'bg-emerald-500/80 text-white' : 'bg-black/50 text-gray-300'
            }`}
            title={useCamera ? 'Switch to Room Preset' : 'Switch to Live Camera'}
          >
            {useCamera ? <Camera className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* CAMERA WARNING BANNER IF FALLBACK ACTIVE */}
      {cameraError && !useCamera && (
        <div className="relative z-30 mx-4 mt-1 bg-amber-500/20 border border-amber-400/40 backdrop-blur-md text-amber-200 text-xs px-3 py-2 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>{cameraError}</span>
          </div>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="text-[11px] underline font-bold hover:text-white"
          >
            Upload Room
          </button>
        </div>
      )}

      {/* SNAPSHOT NOTIFICATION BANNER */}
      {snapshotTaken && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-40 bg-emerald-500 text-white text-xs font-bold px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 animate-bounce">
          <Check className="w-4 h-4" />
          AR Photo Saved to Device!
        </div>
      )}

      {/* BOTTOM CONTROL & SELECTION PANEL */}
      <div className="mt-auto relative z-30 bg-gradient-to-t from-black via-black/90 to-transparent pt-12 pb-6 px-4">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
          <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl backdrop-blur-md">
            <button
              onClick={() => setActiveTab('plants')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'plants' ? 'bg-emerald-500 text-white shadow' : 'text-gray-300 hover:text-white'
              }`}
            >
              Plants
            </button>
            <button
              onClick={() => setActiveTab('pots')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'pots' ? 'bg-emerald-500 text-white shadow' : 'text-gray-300 hover:text-white'
              }`}
            >
              Pots
            </button>
            <button
              onClick={() => setActiveTab('controls')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'controls' ? 'bg-emerald-500 text-white shadow' : 'text-gray-300 hover:text-white'
              }`}
            >
              Adjust
            </button>
            {!useCamera && (
              <button
                onClick={() => setActiveTab('room')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  activeTab === 'room' ? 'bg-emerald-500 text-white shadow' : 'text-gray-300 hover:text-white'
                }`}
              >
                Rooms
              </button>
            )}
          </div>

          {/* Take Snapshot Button */}
          <button
            onClick={handleTakeSnapshot}
            className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-bold shadow-lg active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            Capture
          </button>
        </div>

        {/* TAB CONTENTS */}
        {/* 1. Plants Selector */}
        {activeTab === 'plants' && (
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {AR_PLANTS.map(p => {
              const isSelected = selectedPlant.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPlant(p)}
                  className={`flex flex-col items-center p-2 rounded-2xl border-2 transition-all shrink-0 w-24 bg-white/10 backdrop-blur-md ${
                    isSelected ? 'border-emerald-400 bg-white/20 scale-105 shadow-lg' : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <div className="size-14 flex items-center justify-center p-1">
                    <PlantSvgRenderer type={p.svgType} />
                  </div>
                  <span className="text-[11px] font-bold text-white truncate w-full text-center mt-1">
                    {p.name}
                  </span>
                  <span className="text-[9px] text-emerald-300 font-medium">
                    {p.lightNeed} Light
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 2. Pots Selector */}
        {activeTab === 'pots' && (
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {AR_POTS.map(pot => {
              const isSelected = selectedPot.id === pot.id;
              return (
                <button
                  key={pot.id}
                  onClick={() => setSelectedPot(pot)}
                  className={`flex flex-col items-center p-2 rounded-2xl border-2 transition-all shrink-0 w-24 bg-white/10 backdrop-blur-md ${
                    isSelected ? 'border-emerald-400 bg-white/20 scale-105 shadow-lg' : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <div
                    className="size-10 rounded-full border-2 shadow-inner my-1"
                    style={{ backgroundColor: pot.color, borderColor: pot.borderColor }}
                  />
                  <span className="text-[11px] font-bold text-white truncate w-full text-center">
                    {pot.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* 3. Transform Adjust Controls */}
        {activeTab === 'controls' && (
          <div className="grid grid-cols-2 gap-4 bg-white/5 p-3 rounded-2xl backdrop-blur-md border border-white/10">
            {/* Size Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-gray-200 font-medium">
                <span>Scale Size</span>
                <span>{Math.round(scale * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.4"
                max="2.5"
                step="0.05"
                value={scale}
                onChange={e => setScale(parseFloat(e.target.value))}
                className="accent-emerald-400 cursor-pointer h-1.5 bg-white/20 rounded-lg"
              />
            </div>

            {/* Rotation Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-gray-200 font-medium">
                <span>360° Spin</span>
                <span>{rotation}°</span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                step="5"
                value={rotation}
                onChange={e => setRotation(parseInt(e.target.value))}
                className="accent-emerald-400 cursor-pointer h-1.5 bg-white/20 rounded-lg"
              />
            </div>

            {/* Shadow Slider */}
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-xs text-gray-200 font-medium">
                <span>Floor Shadow</span>
                <span>{Math.round(shadowOpacity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="0.8"
                step="0.05"
                value={shadowOpacity}
                onChange={e => setShadowOpacity(parseFloat(e.target.value))}
                className="accent-emerald-400 cursor-pointer h-1.5 bg-white/20 rounded-lg"
              />
            </div>

            {/* Lock Surface Toggle */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-200 font-medium">Lock Position</span>
              <button
                onClick={() => setIsLocked(!isLocked)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  isLocked ? 'bg-amber-500 text-white' : 'bg-white/20 text-gray-300'
                }`}
              >
                {isLocked ? 'Locked' : 'Unlocked'}
              </button>
            </div>
          </div>
        )}

        {/* 4. Room Presets */}
        {activeTab === 'room' && !useCamera && (
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {ROOM_PRESETS.map(room => {
              const isSelected = selectedRoom === room.url && !customRoomUrl;
              return (
                <button
                  key={room.id}
                  onClick={() => {
                    setSelectedRoom(room.url);
                    setCustomRoomUrl(null);
                  }}
                  className={`flex flex-col items-center p-1.5 rounded-2xl border-2 transition-all shrink-0 w-28 bg-white/10 backdrop-blur-md overflow-hidden ${
                    isSelected ? 'border-emerald-400 scale-105 shadow-lg' : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  <img src={room.url} alt={room.name} className="w-full h-14 object-cover rounded-xl" />
                  <span className="text-[10px] font-bold text-white truncate w-full text-center mt-1">
                    {room.name}
                  </span>
                </button>
              );
            })}

            {/* Custom Room Photo Upload Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col items-center justify-center p-2 rounded-2xl border-2 border-dashed border-emerald-400/60 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 shrink-0 w-28 h-20 transition-all"
            >
              <Upload className="w-5 h-5 mb-1" />
              <span className="text-[10px] font-bold">Upload Room</span>
            </button>
          </div>
        )}

        <p className="text-center text-gray-400 text-[11px] mt-3">
          Drag on screen to reposition • Scroll or pinch to resize • Tap capture to save photo
        </p>
      </div>
    </div>
  );
};

export default ARView;
