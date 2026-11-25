import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause } from 'lucide-react';

/**
 * Interactive3DExperience
 * ─────────────────────────────────────────────────────────────────
 * Displays the photorealistic 3D food video (/videos/showcase_3d.mp4)
 * inside a luxury dark-framed viewport with:
 *  • Segment-aware Pizza (0.0s–4.6s) & Burger (5.0s–9.8s) switcher
 *  • Play / Pause toggle
 *  • Cursor move & click-drag 3D movement on laptop/desktop
 *  • Finger touch-drag 3D movement on mobile & tablets
 */
export default function Interactive3DExperience() {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const dragStartRef = useRef({ x: 0, y: 0 });

  const [modelType, setModelType] = useState('pizza'); // 'pizza' | 'burger'
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [transform, setTransform] = useState({
    x: 0,
    y: 0,
    rotateX: 0,
    rotateY: 0,
    scale: 1.03,
  });

  // Segment boundaries (seconds) in showcase_3d.mp4
  const SEGMENTS = {
    pizza: { start: 0, end: 4.6 },
    burger: { start: 5.0, end: 9.8 },
  };

  // Seek to the selected segment when modelType changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const seg = SEGMENTS[modelType];
    video.currentTime = seg.start;
    if (isPlaying) {
      video.play().catch(() => {});
    }
  }, [modelType]);

  // Keep playback looped cleanly within the selected segment
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video) return;

    const seg = SEGMENTS[modelType];
    if (video.currentTime >= seg.end || video.currentTime < seg.start) {
      video.currentTime = seg.start;
      if (isPlaying) {
        video.play().catch(() => {});
      }
    }
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const resetTransform = () => {
    setIsDragging(false);
    setTransform({ x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1.03 });
  };

  const handlePointerDown = (e) => {
    // Ignore clicks on top control buttons
    if (e.target.closest('button')) return;

    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const el = containerRef.current;
    if (!el) return;

    if (isDragging) {
      const dx = e.clientX - dragStartRef.current.x;
      const dy = e.clientY - dragStartRef.current.y;

      const clampedX = Math.max(-42, Math.min(42, dx * 0.45));
      const clampedY = Math.max(-36, Math.min(36, dy * 0.45));

      setTransform({
        x: clampedX,
        y: clampedY,
        rotateX: Math.max(-22, Math.min(22, -clampedY * 0.55)),
        rotateY: Math.max(-22, Math.min(22, clampedX * 0.55)),
        scale: 1.08,
      });
      return;
    }

    // Smooth hover-follow parallax for mouse cursor on laptop/desktop
    if (e.pointerType === 'mouse') {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;

      setTransform({
        x: nx * 24,
        y: ny * 20,
        rotateX: -ny * 16,
        rotateY: nx * 16,
        scale: 1.05,
      });
    }
  };

  const handlePointerUp = (e) => {
    if (isDragging) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      resetTransform();
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={resetTransform}
      onPointerLeave={resetTransform}
      className={`relative w-full rounded-3xl overflow-hidden bg-[#120A04] border border-[#713600]/40 shadow-2xl select-none touch-none ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{ perspective: '1000px' }}
    >
      {/* Clean Minimal Controls Bar */}
      <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between pointer-events-none">
        {/* Model Switcher */}
        <div className="pointer-events-auto flex items-center bg-[#38240D]/90 backdrop-blur-md p-1.5 rounded-2xl border border-[#713600]/60 shadow-lg">
          <button
            type="button"
            onClick={() => setModelType('pizza')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              modelType === 'pizza'
                ? 'bg-[#C05800] text-[#FDFBD4] shadow-md border border-[#FDFBD4]/30'
                : 'text-[#FDFBD4]/75 hover:text-white'
            }`}
          >
            <span>🍕 Pizza</span>
          </button>

          <button
            type="button"
            onClick={() => setModelType('burger')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              modelType === 'burger'
                ? 'bg-[#C05800] text-[#FDFBD4] shadow-md border border-[#FDFBD4]/30'
                : 'text-[#FDFBD4]/75 hover:text-white'
            }`}
          >
            <span>🍔 Burger</span>
          </button>
        </div>

        {/* Play / Pause Toggle */}
        <div className="pointer-events-auto">
          <button
            type="button"
            onClick={togglePlay}
            className={`w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer ${
              isPlaying
                ? 'bg-[#38240D]/80 text-[#C05800] border-[#713600]/60 hover:bg-[#38240D]'
                : 'bg-[#C05800] text-[#FDFBD4] border-[#FDFBD4]/40'
            }`}
            title={isPlaying ? 'Pause 3D showcase' : 'Play 3D showcase'}
          >
            {isPlaying ? <Pause size={15} /> : <Play size={15} className="translate-x-[1px]" />}
          </button>
        </div>
      </div>

      {/* 3D Movable Video Stage */}
      <div
        className={`w-full h-[320px] sm:h-[400px] lg:h-[460px] flex items-center justify-center overflow-hidden ${
          isDragging ? 'transition-none' : 'transition-transform duration-300 ease-out'
        }`}
        style={{
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0) rotateX(${transform.rotateX}deg) rotateY(${transform.rotateY}deg) scale(${transform.scale})`,
        }}
      >
        <video
          ref={videoRef}
          src="/videos/showcase_3d.mp4"
          autoPlay
          muted
          playsInline
          onTimeUpdate={handleTimeUpdate}
          className="w-full h-full object-cover pointer-events-none"
        />
      </div>

      {/* Subtle Ambient Vignette & Bottom Edge Fade */}
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-[#0F0904]/80 via-transparent to-[#0F0904]/30" />

      {/* Minimal Status Pill */}
      <div className="absolute bottom-4 left-4 z-20 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1E1206]/85 backdrop-blur-md border border-[#713600]/50 text-[11px] text-[#FDFBD4]">
          <span className="w-2 h-2 rounded-full bg-[#C05800] animate-ping" />
          <span className="font-medium">3D Culinary Showcase</span>
          <span className="text-[#C05800] hidden lg:inline">· Move or drag cursor</span>
          <span className="text-[#C05800] lg:hidden">· Drag with finger</span>
        </div>
      </div>
    </div>
  );
}
