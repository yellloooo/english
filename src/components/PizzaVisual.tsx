import React, { useRef } from 'react';
import { PlacedTopping, SauceId, SliceTarget, ToppingId } from '../types/game';

interface PizzaVisualProps {
  sauce: SauceId | null;
  cheese: boolean;
  toppings: PlacedTopping[];
  bakeProgress: number;
  cutAngles: number[];
  size?: number;
  interactiveMode?: 'topping' | 'cutting' | 'readonly';
  showGuides?: boolean;
  targetSlices?: SliceTarget;
  onPlaceTopping?: (x: number, y: number) => void;
  onToggleCutAngle?: (angle: number) => void;
}

function getCrustColors(bake: number): { outer: string; inner: string; rimShadow: string } {
  if (bake < 25) {
    return { outer: '#EED9B7', inner: '#F7EBD5', rimShadow: '#D5B98E' };
  }
  if (bake < 48) {
    return { outer: '#DFB678', inner: '#ECC992', rimShadow: '#BA8B4E' };
  }
  if (bake < 72) {
    return { outer: '#C9843B', inner: '#DA9B52', rimShadow: '#9A5A1E' };
  }
  if (bake < 91) {
    return { outer: '#9E5422', inner: '#B8692F', rimShadow: '#6E3411' };
  }
  return { outer: '#3D2518', inner: '#513222', rimShadow: '#1F120B' };
}

function renderToppingGraphic(t: PlacedTopping) {
  const cx = 160 + t.x * 116;
  const cy = 160 + t.y * 116;

  switch (t.toppingId) {
    case 'pepperoni':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="14" fill="#B91C1C" stroke="#7F1D1D" strokeWidth="1.5" />
          <circle cx="-4" cy="-4" r="2.2" fill="#FCA5A5" opacity="0.7" />
          <circle cx="5" cy="3" r="1.8" fill="#FCA5A5" opacity="0.7" />
          <circle cx="-3" cy="6" r="1.5" fill="#FCA5A5" opacity="0.65" />
          <circle cx="4" cy="-5" r="1.7" fill="#FCA5A5" opacity="0.65" />
        </g>
      );
    case 'mushroom':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <path
            d="M-11,1 C-11,-9 11,-9 11,1 L4,1 L4,10 L-4,10 L-4,1 Z"
            fill="#E5DDD5"
            stroke="#78685B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M-8,-1 C-6,-6 6,-6 8,-1" fill="none" stroke="#9C8A7A" strokeWidth="1.4" />
        </g>
      );
    case 'pepper':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <path
            d="M-10,-4 C-6,-11 6,-11 10,-4 C12,2 8,9 0,9 C-8,9 -12,2 -10,-4 Z"
            fill="none"
            stroke="#15803D"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <path
            d="M-8,-3 C-5,-8 5,-8 8,-3"
            fill="none"
            stroke="#86EFAC"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      );
    case 'olive':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="9.5" fill="#27272A" stroke="#18181B" strokeWidth="1.2" />
          <circle r="4" fill="#FDE68A" opacity="0.88" />
        </g>
      );
    case 'basil':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <path
            d="M0,-12 C8,-9 11,0 0,12 C-11,0 -8,-9 0,-12 Z"
            fill="#16A34A"
            stroke="#14532D"
            strokeWidth="1.3"
          />
          <line x1="0" y1="-9" x2="0" y2="9" stroke="#86EFAC" strokeWidth="1.2" />
        </g>
      );
    case 'onion':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="11" fill="none" stroke="#9333EA" strokeWidth="2.8" />
          <circle r="7" fill="none" stroke="#E9D5FF" strokeWidth="1.6" />
        </g>
      );
    case 'bacon':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <rect x="-12" y="-5" width="24" height="10" rx="2.5" fill="#9A3412" stroke="#7C2D12" strokeWidth="1.2" />
          <line x1="-9" y1="-1" x2="9" y2="-1" stroke="#FDBA74" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="-8" y1="2.5" x2="8" y2="2.5" stroke="#FED7AA" strokeWidth="1.3" strokeLinecap="round" />
        </g>
      );
    case 'jalapeno':
      return (
        <g key={t.id} transform={`translate(${cx}, ${cy}) rotate(${t.rotation})`}>
          <circle r="9" fill="#65A30D" stroke="#365314" strokeWidth="1.4" />
          <circle r="4.5" fill="#ECFCCB" />
          <circle cx="-1.5" cy="-1" r="1" fill="#854D0E" />
          <circle cx="1.8" cy="1.2" r="1" fill="#854D0E" />
        </g>
      );
  }
}

export function getCandidateCutAngles(targetSlices: SliceTarget): number[] {
  if (targetSlices === 4) return [0, 90];
  if (targetSlices === 6) return [0, 60, 120];
  return [0, 45, 90, 135];
}

export const PizzaVisual: React.FC<PizzaVisualProps> = ({
  sauce,
  cheese,
  toppings,
  bakeProgress,
  cutAngles,
  size = 320,
  interactiveMode = 'readonly',
  showGuides = false,
  targetSlices = 6,
  onPlaceTopping,
  onToggleCutAngle,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const crust = getCrustColors(bakeProgress);

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (interactiveMode !== 'topping' || !onPlaceTopping || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const viewX = ((e.clientX - rect.left) / rect.width) * 320;
    const viewY = ((e.clientY - rect.top) / rect.height) * 320;

    // Normalize relative to sauce/cheese radius (116px)
    const nx = (viewX - 160) / 116;
    const ny = (viewY - 160) / 116;
    const dist = Math.hypot(nx, ny);
    if (dist <= 0.92) {
      const clampedDist = Math.min(dist, 0.84);
      const scale = dist > 0 ? clampedDist / dist : 1;
      onPlaceTopping(nx * scale, ny * scale);
    }
  };

  const cheeseOpacity = cheese ? 1 : 0;
  const bakeBrowningOpacity = Math.max(0, Math.min(0.6, (bakeProgress - 45) / 90));
  const burntOpacity = Math.max(0, Math.min(0.75, (bakeProgress - 86) / 22));

  const candidateAngles = getCandidateCutAngles(targetSlices);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 320"
      width={size}
      height={size}
      onClick={handleSvgClick}
      className={`select-none ${
        interactiveMode === 'topping' ? 'cursor-crosshair' : ''
      } max-w-full h-auto drop-shadow-md`}
      role="img"
      aria-label="Handmade pizza"
    >
      {/* Wooden peel or board subtle shadow */}
      <circle cx="160" cy="164" r="144" fill="rgba(35, 27, 21, 0.16)" />

      {/* Outer Crust */}
      <circle cx="160" cy="160" r="142" fill={crust.rimShadow} />
      <circle cx="160" cy="160" r="138" fill={crust.outer} />
      <circle cx="160" cy="160" r="126" fill={crust.inner} />

      {/* Crust char spots when well baked */}
      {bakeProgress >= 55 && (
        <g opacity={Math.min(0.75, (bakeProgress - 50) / 45)}>
          <circle cx="46" cy="90" r="5" fill="#4A2511" />
          <circle cx="270" cy="112" r="6" fill="#4A2511" />
          <circle cx="115" cy="30" r="4.5" fill="#4A2511" />
          <circle cx="220" cy="280" r="5.5" fill="#4A2511" />
          <circle cx="62" cy="235" r="4" fill="#4A2511" />
        </g>
      )}

      {/* Base inner dough */}
      <circle cx="160" cy="160" r="118" fill="#F5E6CC" />

      {/* Sauce layer */}
      {sauce === 'marinara' && (
        <g>
          <circle cx="160" cy="160" r="116" fill="#C83E2B" />
          <circle cx="160" cy="160" r="110" fill="#D94B38" opacity="0.5" />
        </g>
      )}
      {sauce === 'garlic' && (
        <g>
          <circle cx="160" cy="160" r="116" fill="#EFE2C6" />
          <circle cx="120" cy="130" r="2" fill="#65A30D" opacity="0.6" />
          <circle cx="195" cy="145" r="2" fill="#65A30D" opacity="0.6" />
          <circle cx="145" cy="200" r="2" fill="#65A30D" opacity="0.6" />
          <circle cx="185" cy="190" r="1.8" fill="#65A30D" opacity="0.6" />
        </g>
      )}

      {/* Mozzarella Cheese layer */}
      {cheese && (
        <g opacity={cheeseOpacity}>
          <circle cx="160" cy="160" r="111" fill="#FDE68A" />
          <circle cx="125" cy="118" r="26" fill="#FEF3C7" opacity="0.7" />
          <circle cx="198" cy="135" r="24" fill="#FEF3C7" opacity="0.65" />
          <circle cx="140" cy="196" r="28" fill="#FEF3C7" opacity="0.6" />
          <circle cx="195" cy="195" r="22" fill="#FEF3C7" opacity="0.7" />
          <circle cx="162" cy="155" r="32" fill="#FEF9C3" opacity="0.55" />
        </g>
      )}

      {/* 4-Quadrant zone guides in Topping Station */}
      {showGuides && (
        <g pointerEvents="none" opacity="0.65">
          <line
            x1="160"
            y1="38"
            x2="160"
            y2="282"
            stroke="#1E1510"
            strokeWidth="1.6"
            strokeDasharray="5 5"
          />
          <line
            x1="38"
            y1="160"
            x2="282"
            y2="160"
            stroke="#1E1510"
            strokeWidth="1.6"
            strokeDasharray="5 5"
          />
          <text x="108" y="112" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E1510" opacity="0.7">
            TL
          </text>
          <text x="212" y="112" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E1510" opacity="0.7">
            TR
          </text>
          <text x="108" y="216" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E1510" opacity="0.7">
            BL
          </text>
          <text x="212" y="216" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1E1510" opacity="0.7">
            BR
          </text>
        </g>
      )}

      {/* Placed Toppings */}
      <g>{toppings.map((t) => renderToppingGraphic(t))}</g>

      {/* Golden / Crispy Bake Overlay */}
      {bakeProgress > 45 && (
        <circle
          cx="160"
          cy="160"
          r="116"
          fill="#B45309"
          opacity={bakeBrowningOpacity}
          pointerEvents="none"
        />
      )}

      {/* Burnt Overlay */}
      {bakeProgress > 86 && (
        <circle
          cx="160"
          cy="160"
          r="138"
          fill="#1C1917"
          opacity={burntOpacity}
          pointerEvents="none"
        />
      )}

      {/* Interactive Cut Guides in Cut Station */}
      {interactiveMode === 'cutting' &&
        candidateAngles.map((angle) => {
          const isCut = cutAngles.includes(angle);
          const rad = (angle * Math.PI) / 180;
          const x1 = 160 - Math.cos(rad) * 140;
          const y1 = 160 - Math.sin(rad) * 140;
          const x2 = 160 + Math.cos(rad) * 140;
          const y2 = 160 + Math.sin(rad) * 140;
          return (
            <g
              key={`guide-${angle}`}
              onClick={(e) => {
                e.stopPropagation();
                onToggleCutAngle?.(angle);
              }}
              className="cursor-pointer group"
            >
              {/* Wide invisible hit target for easy touch/mouse clicking */}
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="transparent"
                strokeWidth="24"
              />
              {!isCut && (
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                  opacity="0.85"
                />
              )}
            </g>
          );
        })}

      {/* Actual Sliced Seams */}
      {cutAngles.map((angle) => {
        const rad = (angle * Math.PI) / 180;
        const x1 = 160 - Math.cos(rad) * 139;
        const y1 = 160 - Math.sin(rad) * 139;
        const x2 = 160 + Math.cos(rad) * 139;
        const y2 = 160 + Math.sin(rad) * 139;
        return (
          <g
            key={`cut-${angle}`}
            onClick={(e) => {
              if (interactiveMode === 'cutting') {
                e.stopPropagation();
                onToggleCutAngle?.(angle);
              }
            }}
            className={interactiveMode === 'cutting' ? 'cursor-pointer' : ''}
          >
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#451A03" strokeWidth="3.5" opacity="0.85" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#FEF3C7" strokeWidth="1.2" opacity="0.45" />
          </g>
        );
      })}
    </svg>
  );
};

export function ToppingIconBadge({ toppingId }: { toppingId: ToppingId }) {
  return (
    <svg viewBox="0 0 36 36" width="28" height="28" className="shrink-0" aria-hidden="true">
      {renderToppingGraphic({
        id: 'icon',
        toppingId,
        x: (18 - 160) / 116,
        y: (18 - 160) / 116,
        rotation: 0,
      })}
    </svg>
  );
}
