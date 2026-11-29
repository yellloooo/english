import React, { useRef, useState } from 'react';
import {
  CheeseSprinkle,
  PizzaCutLine,
  PlacedTopping,
  SauceId,
  SauceStrokePoint,
  SliceTarget,
  ToppingId,
} from '../types/game';

interface PizzaVisualProps {
  doughStretched?: number;
  sauce: SauceId | null;
  saucePoints?: SauceStrokePoint[];
  sauceCoverage?: number;
  cheese: boolean;
  cheeseSprinkles?: CheeseSprinkle[];
  cheeseCoverage?: number;
  toppings: PlacedTopping[];
  bakeProgress: number;
  burnDamage?: number;
  crustRotation?: number;
  cuts: PizzaCutLine[];
  size?: number;
  interactiveMode?: 'dough' | 'sauce' | 'cheese' | 'topping' | 'cutting' | 'readonly';
  showGuides?: boolean;
  showCutGuides?: boolean;
  targetSlices?: SliceTarget;
  onStretchDough?: () => void;
  onPaintSauce?: (x: number, y: number) => void;
  onSprinkleCheese?: (x: number, y: number) => void;
  onPlaceTopping?: (x: number, y: number) => void;
  onCommitCut?: (cut: PizzaCutLine) => void;
}

function getCrustColors(bake: number, burnDamage: number): { outer: string; inner: string; rim: string } {
  if (burnDamage >= 65 || bake >= 93) {
    return { outer: '#3D2314', inner: '#4A2B18', rim: '#1A120B' };
  }
  if (bake < 25) {
    return { outer: '#F5DFB8', inner: '#FFF0D4', rim: '#1A120B' };
  }
  if (bake < 48) {
    return { outer: '#EAC07B', inner: '#F5D293', rim: '#1A120B' };
  }
  if (bake < 72) {
    return { outer: '#DF8E38', inner: '#EFA34C', rim: '#1A120B' };
  }
  return { outer: '#B85A1F', inner: '#CE6F2F', rim: '#1A120B' };
}

function renderToppingGraphic(t: PlacedTopping) {
  const cx = 160 + t.x * 112;
  const cy = 160 + t.y * 112;

  switch (t.toppingId) {
    case 'pepperoni':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="15" fill="#EF4444" stroke="#1A120B" strokeWidth="2.4" />
          <circle cx="-4.5" cy="-4.5" r="2.6" fill="#FECACA" />
          <circle cx="5.5" cy="3.5" r="2.1" fill="#FECACA" />
          <circle cx="-3.5" cy="6" r="1.8" fill="#FECACA" />
          <circle cx="4.5" cy="-5.5" r="2" fill="#FECACA" />
        </g>
      );
    case 'mushroom':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <path
            d="M-12,1 C-12,-10 12,-10 12,1 L4.5,1 L4.5,11 L-4.5,11 L-4.5,1 Z"
            fill="#F3ECE1"
            stroke="#1A120B"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M-8,-1 C-6,-6 6,-6 8,-1" fill="none" stroke="#9CA3AF" strokeWidth="1.6" />
        </g>
      );
    case 'pepper':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <path
            d="M-11,-4 C-6,-12 6,-12 11,-4 C13,3 8,10 0,10 C-8,10 -13,3 -11,-4 Z"
            fill="none"
            stroke="#1A120B"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M-11,-4 C-6,-12 6,-12 11,-4 C13,3 8,10 0,10 C-8,10 -13,3 -11,-4 Z"
            fill="none"
            stroke="#22C55E"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
        </g>
      );
    case 'olive':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="10.5" fill="#27272A" stroke="#1A120B" strokeWidth="2.2" />
          <circle r="4.2" fill="#FDE047" stroke="#1A120B" strokeWidth="1.2" />
        </g>
      );
    case 'basil':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <path
            d="M0,-13 C9,-9 12,0 0,13 C-12,0 -9,-9 0,-13 Z"
            fill="#22C55E"
            stroke="#1A120B"
            strokeWidth="2.2"
          />
          <line x1="0" y1="-9" x2="0" y2="9" stroke="#14532D" strokeWidth="1.6" />
        </g>
      );
    case 'onion':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="11.5" fill="none" stroke="#1A120B" strokeWidth="5.2" />
          <circle r="11.5" fill="none" stroke="#C084FC" strokeWidth="2.8" />
        </g>
      );
    case 'bacon':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <rect
            x="-13"
            y="-6"
            width="26"
            height="12"
            rx="3.5"
            fill="#EA580C"
            stroke="#1A120B"
            strokeWidth="2.2"
          />
          <line x1="-9" y1="-1.5" x2="9" y2="-1.5" stroke="#FED7AA" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="-8" y1="2.5" x2="8" y2="2.5" stroke="#FEF3C7" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case 'jalapeno':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="10" fill="#84CC16" stroke="#1A120B" strokeWidth="2.2" />
          <circle r="4.8" fill="#ECFCCB" />
          <circle cx="-1.5" cy="-1" r="1.1" fill="#713F12" />
          <circle cx="1.8" cy="1.2" r="1.1" fill="#713F12" />
        </g>
      );
  }
}

export function getCandidateCutAngles(targetSlices: SliceTarget): number[] {
  if (targetSlices === 4) return [0, 90];
  if (targetSlices === 6) return [0, 60, 120];
  return [0, 45, 90, 135];
}

function clipLineToCircle(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  cx: number,
  cy: number,
  r: number
): { x1: number; y1: number; x2: number; y2: number; centerOffset: number } | null {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1) return null;

  const fx = x1 - cx;
  const fy = y1 - cy;
  const a = lenSq;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - r * r;
  const disc = b * b - 4 * a * c;
  if (disc <= 0) return null;

  const sqrtDisc = Math.sqrt(disc);
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);
  if (t2 < 0 || t1 > 1) return null;

  const ct1 = Math.max(0, t1);
  const ct2 = Math.min(1, t2);
  const ix1 = x1 + ct1 * dx;
  const iy1 = y1 + ct1 * dy;
  const ix2 = x1 + ct2 * dx;
  const iy2 = y1 + ct2 * dy;
  const chordLen = Math.hypot(ix2 - ix1, iy2 - iy1);
  if (chordLen < r * 1.15) return null;

  // Perpendicular distance from center (0..1)
  const distToCenter = Math.abs(dx * (cy - y1) - dy * (cx - x1)) / Math.sqrt(lenSq);
  return {
    x1: ix1,
    y1: iy1,
    x2: ix2,
    y2: iy2,
    centerOffset: Math.min(1, distToCenter / r),
  };
}

export const PizzaVisual: React.FC<PizzaVisualProps> = ({
  doughStretched = 100,
  sauce,
  saucePoints = [],
  sauceCoverage = 100,
  cheese,
  cheeseSprinkles = [],
  cheeseCoverage = 100,
  toppings,
  bakeProgress,
  burnDamage = 0,
  crustRotation = 0,
  cuts,
  size = 320,
  interactiveMode = 'readonly',
  showGuides = false,
  showCutGuides = false,
  targetSlices = 6,
  onStretchDough,
  onPaintSauce,
  onSprinkleCheese,
  onPlaceTopping,
  onCommitCut,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragCut, setDragCut] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(
    null
  );
  const lastPaintAtRef = useRef(0);

  const crust = getCrustColors(bakeProgress, burnDamage);
  const stretchScale = 0.45 + (Math.min(100, doughStretched) / 100) * 0.55;

  const getViewCoords = (clientX: number, clientY: number) => {
    if (!svgRef.current) return { vx: 160, vy: 160, nx: 0, ny: 0 };
    const rect = svgRef.current.getBoundingClientRect();
    const vx = ((clientX - rect.left) / rect.width) * 320;
    const vy = ((clientY - rect.top) / rect.height) * 320;
    const nx = (vx - 160) / 112;
    const ny = (vy - 160) / 112;
    return { vx, vy, nx, ny };
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const { vx, vy, nx, ny } = getViewCoords(e.clientX, e.clientY);
    const dist = Math.hypot(nx, ny);

    if (interactiveMode === 'dough') {
      onStretchDough?.();
      return;
    }

    if (interactiveMode === 'sauce' && sauce) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      if (dist <= 0.96) {
        onPaintSauce?.(nx, ny);
      }
      return;
    }

    if (interactiveMode === 'cheese') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      if (dist <= 0.94) {
        onSprinkleCheese?.(nx, ny);
      }
      return;
    }

    if (interactiveMode === 'topping' && dist <= 0.94) {
      const clampedDist = Math.min(dist, 0.84);
      const scale = dist > 0 ? clampedDist / dist : 1;
      onPlaceTopping?.(nx * scale, ny * scale);
      return;
    }

    if (interactiveMode === 'cutting') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDragging(true);
      setDragCut({ x1: vx, y1: vy, x2: vx, y2: vy });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const { vx, vy, nx, ny } = getViewCoords(e.clientX, e.clientY);
    const dist = Math.hypot(nx, ny);
    const now = Date.now();

    if (interactiveMode === 'sauce' && sauce && dist <= 0.96) {
      if (now - lastPaintAtRef.current >= 28) {
        lastPaintAtRef.current = now;
        onPaintSauce?.(nx, ny);
      }
    } else if (interactiveMode === 'cheese' && dist <= 0.94) {
      if (now - lastPaintAtRef.current >= 32) {
        lastPaintAtRef.current = now;
        onSprinkleCheese?.(nx, ny);
      }
    } else if (interactiveMode === 'cutting' && dragCut) {
      setDragCut((prev) => (prev ? { ...prev, x2: vx, y2: vy } : null));
    }
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);

    if (interactiveMode === 'cutting' && dragCut && onCommitCut) {
      const clipped = clipLineToCircle(
        dragCut.x1,
        dragCut.y1,
        dragCut.x2,
        dragCut.y2,
        160,
        160,
        136
      );
      if (clipped) {
        onCommitCut({
          id: `cut-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          x1: clipped.x1,
          y1: clipped.y1,
          x2: clipped.x2,
          y2: clipped.y2,
          centerOffset: clipped.centerOffset,
        });
      }
      setDragCut(null);
    }
  };

  const candidateAngles = getCandidateCutAngles(targetSlices);
  const bakeBrowningOpacity = Math.max(0, Math.min(0.5, (bakeProgress - 45) / 90));
  const burnOpacity = Math.max(
    0,
    Math.min(0.72, Math.max((burnDamage - 25) / 90, (bakeProgress - 88) / 22))
  );

  const cursorClass =
    interactiveMode === 'dough'
      ? 'cursor-pointer'
      : interactiveMode === 'sauce' || interactiveMode === 'cheese'
      ? 'cursor-grab active:cursor-grabbing'
      : interactiveMode === 'topping' || interactiveMode === 'cutting'
      ? 'cursor-crosshair'
      : '';

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 320"
      width={size}
      height={size}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`select-none touch-none ${cursorClass} max-w-full h-auto`}
      role="img"
      aria-label="Cartoon pizza"
    >
      <g transform={`translate(160, 160) rotate(${crustRotation}) scale(${stretchScale}) translate(-160, -160)`}>
        {/* Comic Drop Shadow */}
        <circle cx="163" cy="166" r="140" fill="rgba(26, 18, 11, 0.25)" />

        {/* Bold Comic Crust */}
        <circle cx="160" cy="160" r="139" fill={crust.outer} stroke={crust.rim} strokeWidth="4" />
        <circle cx="160" cy="160" r="123" fill={crust.inner} />

        {/* Crust blisters */}
        {bakeProgress >= 45 && (
          <g opacity={Math.min(0.8, (bakeProgress - 40) / 45)}>
            <circle cx="48" cy="92" r="5.5" fill="#4A2511" />
            <circle cx="268" cy="112" r="6" fill="#4A2511" />
            <circle cx="115" cy="32" r="5" fill="#4A2511" />
            <circle cx="220" cy="278" r="5.5" fill="#4A2511" />
            <circle cx="62" cy="235" r="4.5" fill="#4A2511" />
          </g>
        )}

        {/* Inner Dough Base */}
        <circle cx="160" cy="160" r="115" fill="#FFF3D6" stroke="#1A120B" strokeWidth="2" opacity="0.9" />

        {/* Sauce Layer: either full finished base (>=85% coverage) or interactive drag strokes */}
        {sauce && sauceCoverage >= 85 && (
          <circle
            cx="160"
            cy="160"
            r="112"
            fill={sauce === 'marinara' ? '#EF4444' : '#FDE68A'}
            opacity={sauce === 'marinara' ? 0.95 : 0.85}
          />
        )}
        {sauce && saucePoints.length > 0 && (
          <g>
            {saucePoints.map((pt, i) => (
              <circle
                key={i}
                cx={160 + pt.x * 106}
                cy={160 + pt.y * 106}
                r="22"
                fill={sauce === 'marinara' ? '#EF4444' : '#FDE68A'}
                opacity="0.88"
              />
            ))}
          </g>
        )}

        {/* Mozzarella Layer: full melted base (>=85%) or interactive cheese sprinkles */}
        {cheese && cheeseCoverage >= 85 && (
          <g>
            <circle cx="160" cy="160" r="106" fill="#FDE047" opacity="0.88" />
            <circle cx="122" cy="118" r="24" fill="#FEF08A" opacity="0.75" />
            <circle cx="196" cy="134" r="22" fill="#FEF08A" opacity="0.7" />
            <circle cx="138" cy="196" r="26" fill="#FEF08A" opacity="0.65" />
            <circle cx="195" cy="194" r="20" fill="#FEF08A" opacity="0.7" />
          </g>
        )}
        {cheeseSprinkles.length > 0 && (
          <g>
            {cheeseSprinkles.map((c, idx) => (
              <g
                key={idx}
                transform={`translate(${160 + c.x * 104}, ${160 + c.y * 104}) rotate(${c.rotation})`}
              >
                <rect x="-8" y="-2.5" width="16" height="5" rx="2" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.9" />
                <rect x="-4" y="4" width="14" height="4.5" rx="2" fill="#FDE047" stroke="#CA8A04" strokeWidth="0.9" />
              </g>
            ))}
          </g>
        )}

        {/* 4-Quadrant Guides in Topping Station */}
        {showGuides && (
          <g pointerEvents="none" opacity="0.72">
            <line x1="160" y1="42" x2="160" y2="278" stroke="#1A120B" strokeWidth="2" strokeDasharray="6 5" />
            <line x1="42" y1="160" x2="278" y2="160" stroke="#1A120B" strokeWidth="2" strokeDasharray="6 5" />
            <text x="108" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1A120B">TL</text>
            <text x="212" y="112" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1A120B">TR</text>
            <text x="108" y="216" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1A120B">BL</text>
            <text x="212" y="216" textAnchor="middle" fontSize="12" fontWeight="900" fill="#1A120B">BR</text>
          </g>
        )}

        {/* Placed Cartoon Toppings */}
        <g>{toppings.map((t) => renderToppingGraphic(t))}</g>

        {/* Golden Bake Browning */}
        {bakeProgress > 45 && (
          <circle
            cx="160"
            cy="160"
            r="112"
            fill="#B45309"
            opacity={bakeBrowningOpacity}
            pointerEvents="none"
          />
        )}

        {/* Scorch / Burn Patches from Oven Flare-Ups */}
        {(burnDamage > 22 || bakeProgress > 88) && (
          <g opacity={burnOpacity} pointerEvents="none">
            <circle cx="160" cy="160" r="136" fill="#1C1917" />
            <circle cx="95" cy="95" r="28" fill="#0C0A09" />
            <circle cx="228" cy="210" r="32" fill="#0C0A09" />
          </g>
        )}
      </g>

      {/* Optional Faint Slice Guides */}
      {interactiveMode === 'cutting' && showCutGuides && (
        <g pointerEvents="none" opacity="0.45">
          <circle cx="160" cy="160" r="5" fill="#1A120B" />
          {candidateAngles.map((angle) => {
            const rad = (angle * Math.PI) / 180;
            const x1 = 160 - Math.cos(rad) * 138;
            const y1 = 160 - Math.sin(rad) * 138;
            const x2 = 160 + Math.cos(rad) * 138;
            const y2 = 160 + Math.sin(rad) * 138;
            return (
              <line
                key={`cg-${angle}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
            );
          })}
        </g>
      )}

      {/* Committed Cut Lines */}
      {cuts.map((c) => (
        <g key={c.id} pointerEvents="none">
          <line x1={c.x1} y1={c.y1} x2={c.x2} y2={c.y2} stroke="#1A120B" strokeWidth="4.5" strokeLinecap="round" />
          <line x1={c.x1} y1={c.y1} x2={c.x2} y2={c.y2} stroke="#FEF08A" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </g>
      ))}

      {/* Live Dragging Pizza Cutter Blade */}
      {dragCut && (
        <g pointerEvents="none">
          <line
            x1={dragCut.x1}
            y1={dragCut.y1}
            x2={dragCut.x2}
            y2={dragCut.y2}
            stroke="#FACC15"
            strokeWidth="3.5"
            strokeDasharray="7 4"
            strokeLinecap="round"
          />
          <circle
            cx={dragCut.x2}
            cy={dragCut.y2}
            r="11"
            fill="#E2E8F0"
            stroke="#1A120B"
            strokeWidth="2.5"
          />
          <circle cx={dragCut.x2} cy={dragCut.y2} r="3.5" fill="#EF4444" />
        </g>
      )}
    </svg>
  );
};

export function ToppingIconBadge({ toppingId }: { toppingId: ToppingId }) {
  return (
    <svg viewBox="0 0 36 36" width="28" height="28" className="shrink-0" aria-hidden="true">
      {renderToppingGraphic({
        id: 'icon',
        toppingId,
        x: (18 - 160) / 112,
        y: (18 - 160) / 112,
        rotation: 0,
      })}
    </svg>
  );
}
