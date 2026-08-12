import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

interface ShareCardProps {
  plantName: string;
  scientificName?: string;
  plantImage: string;
  careStats?: {
    light?: string;
    water?: string;
    difficulty?: string;
    petSafe?: boolean;
  };
  description?: string;
  onClose: () => void;
}

type CardTheme = 'forest' | 'sunset' | 'minimal' | 'midnight';
type CardFormat = 'story' | 'square';

const THEMES: Record<CardTheme, { name: string; bg: string; text: string; subtext: string; badgeBg: string; border: string }> = {
  forest: {
    name: 'Botanical Forest',
    bg: 'bg-gradient-to-b from-emerald-900 via-emerald-950 to-zinc-950',
    text: 'text-amber-100',
    subtext: 'text-emerald-300',
    badgeBg: 'bg-emerald-800/80 text-emerald-100 border-emerald-600/40',
    border: 'border-emerald-700/50'
  },
  sunset: {
    name: 'Sunset Amber',
    bg: 'bg-gradient-to-b from-amber-800 via-orange-900 to-stone-950',
    text: 'text-amber-50',
    subtext: 'text-amber-200',
    badgeBg: 'bg-amber-800/80 text-amber-100 border-amber-600/40',
    border: 'border-amber-700/50'
  },
  minimal: {
    name: 'Minimal Clean',
    bg: 'bg-gradient-to-b from-stone-50 via-amber-50/40 to-stone-100',
    text: 'text-stone-900',
    subtext: 'text-emerald-800',
    badgeBg: 'bg-emerald-100 text-emerald-900 border-emerald-300',
    border: 'border-stone-300'
  },
  midnight: {
    name: 'Midnight Mint',
    bg: 'bg-gradient-to-b from-zinc-900 via-slate-950 to-black',
    text: 'text-white',
    subtext: 'text-teal-300',
    badgeBg: 'bg-teal-950 text-teal-200 border-teal-800',
    border: 'border-zinc-800'
  }
};

export const ShareCardModal: React.FC<ShareCardProps> = ({
  plantName,
  scientificName = 'Botanical Species',
  plantImage,
  careStats,
  description,
  onClose
}) => {
  const { isDarkMode } = useTheme();
  const [theme, setTheme] = useState<CardTheme>('forest');
  const [format, setFormat] = useState<CardFormat>('story');
  const [customNote, setCustomNote] = useState<string>('Thriving with Plantify 🌿');
  const [showToast, setShowToast] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const activeTheme = THEMES[theme];

  const triggerToast = (msg: string) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(null), 2500);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${plantName} - Plant ID Card`,
          text: `Check out my ${plantName} (${scientificName}) on Plantify! ${customNote}`,
          url: window.location.href,
        });
        triggerToast('Shared successfully! 📤');
      } catch (err) {
        // User cancelled or share failed
      }
    } else {
      handleCopyLink();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    triggerToast('Plant link copied to clipboard! 📋');
  };

  // HTML5 Canvas Render & Download PNG
  const handleDownloadImage = () => {
    if (!cardRef.current) return;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dimensions based on format
    const width = format === 'story' ? 540 : 540;
    const height = format === 'story' ? 960 : 540;

    canvas.width = width;
    canvas.height = height;

    // Draw Background Gradient
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    if (theme === 'forest') {
      grad.addColorStop(0, '#064e3b');
      grad.addColorStop(0.5, '#022c22');
      grad.addColorStop(1, '#09090b');
    } else if (theme === 'sunset') {
      grad.addColorStop(0, '#9a3412');
      grad.addColorStop(0.5, '#7c2d12');
      grad.addColorStop(1, '#0c0a09');
    } else if (theme === 'minimal') {
      grad.addColorStop(0, '#fafaf9');
      grad.addColorStop(1, '#f5f5f4');
    } else {
      grad.addColorStop(0, '#18181b');
      grad.addColorStop(1, '#000000');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Draw Decorative Borders
    ctx.strokeStyle = theme === 'minimal' ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, width - 32, height - 32);

    // Load & Draw Plant Image
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = plantImage;

    img.onload = () => {
      // Draw plant photo area
      const imgHeight = format === 'story' ? 420 : 280;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(32, 80, width - 64, imgHeight, 24);
      ctx.clip();
      ctx.drawImage(img, 32, 80, width - 64, imgHeight);
      ctx.restore();

      // Text colors
      const textColor = theme === 'minimal' ? '#1c1917' : '#fef3c7';
      const subtextColor = theme === 'minimal' ? '#065f46' : '#6ee7b7';

      // Brand Title
      ctx.font = 'bold 16px sans-serif';
      ctx.fillStyle = subtextColor;
      ctx.fillText('PLANTIFY BOTANICAL ID', 36, 52);

      // Plant Name
      const textY = 80 + imgHeight + 48;
      ctx.font = 'bold 32px sans-serif';
      ctx.fillStyle = textColor;
      ctx.fillText(plantName, 36, textY);

      // Scientific Name
      ctx.font = 'italic 18px sans-serif';
      ctx.fillStyle = subtextColor;
      ctx.fillText(scientificName, 36, textY + 28);

      // Care Badges
      let badgeX = 36;
      const badgeY = textY + 65;

      const drawBadge = (label: string) => {
        ctx.font = 'bold 12px sans-serif';
        const textWidth = ctx.measureText(label).width;
        ctx.fillStyle = theme === 'minimal' ? '#d1fae5' : 'rgba(255,255,255,0.15)';
        ctx.roundRect(badgeX, badgeY, textWidth + 20, 28, 8);
        ctx.fill();
        ctx.fillStyle = theme === 'minimal' ? '#065f46' : '#ffffff';
        ctx.fillText(label, badgeX + 10, badgeY + 18);
        badgeX += textWidth + 30;
      };

      if (careStats?.water) drawBadge(`💧 ${careStats.water}`);
      if (careStats?.light) drawBadge(`☀️ ${careStats.light}`);
      if (careStats?.petSafe !== undefined) drawBadge(careStats.petSafe ? '🐾 Pet Safe' : '⚠️ Toxic');

      // Custom Note & Footer
      ctx.font = '14px sans-serif';
      ctx.fillStyle = theme === 'minimal' ? '#78716c' : '#a1a1aa';
      ctx.fillText(`"${customNote}"`, 36, height - 52);

      // Export canvas as image download
      const link = document.createElement('a');
      link.download = `${plantName.toLowerCase().replace(/\s+/g, '-')}-card.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      triggerToast('Downloaded Plant ID Card PNG! 📸');
    };

    img.onerror = () => {
      triggerToast('Downloading card image frame...');
      const link = document.createElement('a');
      link.download = `${plantName.toLowerCase().replace(/\s+/g, '-')}-card.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-zinc-900 w-full max-w-xl rounded-3xl p-5 sm:p-6 flex flex-col gap-5 shadow-2xl my-auto animate-spring-in">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <span className="text-xl">📤</span>
            <div>
              <h3 className="font-bold text-lg text-text-primary dark:text-white">Plant ID Story Card</h3>
              <p className="text-xs text-text-secondary dark:text-gray-400">Customize & share your plant on social stories</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/5 dark:hover:bg-white/10 text-gray-500 transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Controls: Theme & Format */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Theme Selector */}
          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1.5">Card Aesthetics</label>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.keys(THEMES) as CardTheme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all truncate ${
                    theme === t
                      ? 'border-forest ring-2 ring-forest/30 bg-forest/10 text-forest dark:text-emerald-400'
                      : 'border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {THEMES[t].name}
                </button>
              ))}
            </div>
          </div>

          {/* Format Selector */}
          <div>
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1.5">Aspect Ratio</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => setFormat('story')}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                  format === 'story'
                    ? 'border-forest ring-2 ring-forest/30 bg-forest/10 text-forest dark:text-emerald-400'
                    : 'border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                <span className="material-symbols-outlined text-sm">smartphone</span> Story (9:16)
              </button>

              <button
                onClick={() => setFormat('square')}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1 ${
                  format === 'square'
                    ? 'border-forest ring-2 ring-forest/30 bg-forest/10 text-forest dark:text-emerald-400'
                    : 'border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                <span className="material-symbols-outlined text-sm">crop_square</span> Square (1:1)
              </button>
            </div>
          </div>
        </div>

        {/* Custom Caption / Tagline Input */}
        <div>
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 block mb-1">Personal Note / Tagline</label>
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder="Add a cute caption..."
            maxLength={60}
            className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-800 text-xs text-text-primary dark:text-white focus:outline-none focus:border-forest"
          />
        </div>

        {/* Live Visual Card Preview Container */}
        <div className="flex justify-center my-1">
          <div
            ref={cardRef}
            className={`relative rounded-3xl p-6 shadow-2xl border ${activeTheme.bg} ${activeTheme.text} ${activeTheme.border} transition-all duration-300 flex flex-col justify-between overflow-hidden select-none ${
              format === 'story' ? 'w-[280px] h-[480px]' : 'w-[280px] h-[340px]'
            }`}
          >
            {/* Watermark Logo Header */}
            <div className="flex items-center justify-between relative z-10">
              <div className="flex items-center gap-1.5">
                <span className="text-base">🪴</span>
                <span className={`text-[10px] font-black uppercase tracking-widest ${activeTheme.subtext}`}>
                  Plantify Botanical ID
                </span>
              </div>
              <span className="text-[10px] font-bold opacity-60">PRO</span>
            </div>

            {/* Plant Photo Cutout */}
            <div className={`relative w-full rounded-2xl overflow-hidden shadow-md my-3 border ${activeTheme.border} ${format === 'story' ? 'h-52' : 'h-36'}`}>
              <img
                src={plantImage}
                alt={plantName}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Plant Details */}
            <div className="relative z-10 flex flex-col gap-1.5">
              <div>
                <h2 className="font-display font-black text-xl leading-tight truncate">{plantName}</h2>
                <p className={`text-xs italic ${activeTheme.subtext} font-medium truncate`}>{scientificName}</p>
              </div>

              {/* Care Chips */}
              <div className="flex flex-wrap gap-1 mt-1">
                {careStats?.water && (
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${activeTheme.badgeBg}`}>
                    💧 {careStats.water}
                  </span>
                )}
                {careStats?.light && (
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${activeTheme.badgeBg}`}>
                    ☀️ {careStats.light}
                  </span>
                )}
                {careStats?.petSafe !== undefined && (
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md border ${activeTheme.badgeBg}`}>
                    {careStats.petSafe ? '🐾 Pet Safe' : '⚠️ Toxic'}
                  </span>
                )}
              </div>

              {/* Caption */}
              <p className="text-[10px] italic opacity-80 mt-1 truncate">
                "{customNote}"
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 dark:border-zinc-800">
          <button
            onClick={handleDownloadImage}
            className="py-2.5 px-3 rounded-xl bg-forest text-white font-bold text-xs shadow-md hover:bg-forest/90 active:scale-95 transition-all flex items-center justify-center gap-1.5 col-span-1"
          >
            <span className="material-symbols-outlined text-base">download</span> Download
          </button>

          <button
            onClick={handleShare}
            className="py-2.5 px-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800 font-bold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 col-span-1"
          >
            <span className="material-symbols-outlined text-base">share</span> Share
          </button>

          <button
            onClick={handleCopyLink}
            className="py-2.5 px-3 rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-gray-300 font-bold text-xs active:scale-95 transition-all flex items-center justify-center gap-1.5 col-span-1"
          >
            <span className="material-symbols-outlined text-base">link</span> Copy Link
          </button>
        </div>
      </div>

      {/* Floating Toast */}
      {showToast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 bg-forest text-white px-4 py-2 rounded-full text-xs font-semibold shadow-lg animate-bounce">
          {showToast}
        </div>
      )}
    </div>
  );
};

export default ShareCardModal;
