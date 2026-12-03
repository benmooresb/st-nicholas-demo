'use client';

import { useEffect, useRef, useState } from 'react';

const DESIGN_W = 1440;
const BAR_H = 110;   // title bar design px
const CANVAS_H = 750; // 860 - 110

export default function GalaPage() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    function rescale() {
      const s = Math.min(window.innerWidth / DESIGN_W, window.innerHeight / (BAR_H + CANVAS_H));
      setScale(s);
      if (canvasRef.current) canvasRef.current.style.transform = `scale(${s})`;
    }
    rescale();
    window.addEventListener('resize', rescale);
    return () => window.removeEventListener('resize', rescale);
  }, []);

  const barH = Math.round(BAR_H * scale);

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#fff', zIndex: 50, overflow: 'hidden' }}>
      {/* Title bar — always full viewport width, outside the scaled canvas */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: barH,
        background: '#14325c', display: 'flex', alignItems: 'center',
        paddingLeft: Math.round(60 * scale),
      }}>
        <span style={{ color: '#fff', fontSize: Math.round(34 * scale), fontWeight: 700, letterSpacing: '-0.01em' }}>
          Gala Fundraiser: Live Total
        </span>
      </div>

      {/* Scaled canvas — sits below title bar, elements use original coords minus 110 */}
      <div
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: barH,
          left: 0,
          width: DESIGN_W,
          height: CANVAS_H,
          transformOrigin: 'top left',
        }}
      >
        {/* Goal meter — XMPCXYDM (original top 160 → 160-110=50) */}
        <div style={{
          position: 'absolute', left: 60, top: 50, width: 500,
          transformOrigin: 'top left', transform: 'scale(1.75)',
        }}>
          <a href="#XMPCXYDM" style={{ display: 'none' }}></a>
        </div>

        {/* Recent donations — XYBPDRFG (original top 330 → 330-110=220) */}
        <div style={{
          position: 'absolute', left: 60, top: 220, width: 520,
          transformOrigin: 'top left', transform: 'scale(1.2)',
        }}>
          <a href="#XYBPDRFG" style={{ display: 'none' }}></a>
        </div>

        {/* Scan to give label (original top 150 → 150-110=40) */}
        <div style={{
          position: 'absolute', left: 990, top: 40, width: 390,
          color: '#14325c', fontSize: 26, fontWeight: 700,
        }}>
          Scan to give
        </div>

        {/* QR code — XMRJQJBK (original top 230 → 230-110=120) */}
        <div style={{
          position: 'absolute', left: 990, top: 120, width: 200,
          transformOrigin: 'top left', transform: 'scale(1.95)',
        }}>
          <a href="#XMRJQJBK" style={{ display: 'none' }}></a>
        </div>
      </div>
    </div>
  );
}
