'use client';

import { useEffect, useRef } from 'react';

const DESIGN_W = 1440;
const DESIGN_H = 860;

export default function GalaPage() {
  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function rescale() {
      const el = canvasRef.current;
      if (!el) return;
      const s = Math.min(window.innerWidth / DESIGN_W, window.innerHeight / DESIGN_H);
      el.style.transform = `scale(${s})`;
    }
    rescale();
    window.addEventListener('resize', rescale);
    return () => window.removeEventListener('resize', rescale);
  }, []);

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#fff', zIndex: 50, overflow: 'hidden' }}>
      <div
        ref={canvasRef}
        style={{
          position: 'absolute',
          width: DESIGN_W,
          height: DESIGN_H,
          transformOrigin: 'top left',
        }}
      >
        {/* Top bar */}
        <div style={{
          position: 'absolute', top: 0, left: 0, width: DESIGN_W, height: 110,
          background: '#14325c', display: 'flex', alignItems: 'center', paddingLeft: 60,
        }}>
          <span style={{ color: '#fff', fontSize: 34, fontWeight: 700, letterSpacing: '-0.01em' }}>
            Gala Fundraiser: Live Total
          </span>
        </div>

        {/* Goal meter — XMPCXYDM */}
        <div style={{
          position: 'absolute', left: 60, top: 160, width: 500,
          transformOrigin: 'top left', transform: 'scale(1.75)',
        }}>
          <a href="#XMPCXYDM" style={{ display: 'none' }}></a>
        </div>

        {/* Recent donations — XYBPDRFG */}
        <div style={{
          position: 'absolute', left: 60, top: 330, width: 520,
          transformOrigin: 'top left', transform: 'scale(1.2)',
        }}>
          <a href="#XYBPDRFG" style={{ display: 'none' }}></a>
        </div>

        {/* Scan to give label */}
        <div style={{
          position: 'absolute', left: 990, top: 150, width: 390,
          color: '#14325c', fontSize: 26, fontWeight: 700,
        }}>
          Scan to give
        </div>

        {/* QR code — XMRJQJBK */}
        <div style={{
          position: 'absolute', left: 990, top: 230, width: 200,
          transformOrigin: 'top left', transform: 'scale(1.95)',
        }}>
          <a href="#XMRJQJBK" style={{ display: 'none' }}></a>
        </div>
      </div>
    </div>
  );
}
