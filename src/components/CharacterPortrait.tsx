import type { RefObject } from 'react';
import type { CustomAppearance, EyeShape, PlayerGender, PortraitBackdrop } from '../types/lioden';

const BACKDROPS: Record<
  PortraitBackdrop,
  {
    skyTop: string;
    skyMid: string;
    skyBot: string;
    sun: string;
    sunWarm: string;
    trunk: string;
    trunkLit: string;
    leaf: string;
    leafDeep: string;
  }
> = {
  forest_dawn: {
    skyTop: '#DCEBA5',
    skyMid: '#8AB55D',
    skyBot: '#304923',
    sun: '#FFF8CC',
    sunWarm: '#F5DA7A',
    trunk: '#293D1E',
    trunkLit: '#5A6D3C',
    leaf: '#9AC066',
    leafDeep: '#486C34',
  },
  amber_dusk: {
    skyTop: '#F7D286',
    skyMid: '#B98142',
    skyBot: '#3B2817',
    sun: '#FFEBB0',
    sunWarm: '#F3AD56',
    trunk: '#3D2715',
    trunkLit: '#7A542C',
    leaf: '#CFA04E',
    leafDeep: '#6A4C25',
  },
  moon_pines: {
    skyTop: '#B2CFC5',
    skyMid: '#4E776B',
    skyBot: '#182A23',
    sun: '#EBF9F2',
    sunWarm: '#9BD2BF',
    trunk: '#162720',
    trunkLit: '#365B4C',
    leaf: '#75A591',
    leafDeep: '#2D4D3F',
  },
  hearth_fire: {
    skyTop: '#E5BE7D',
    skyMid: '#7F783D',
    skyBot: '#292716',
    sun: '#FFE199',
    sunWarm: '#F29C4B',
    trunk: '#2E2616',
    trunkLit: '#6E5530',
    leaf: '#BA9B4E',
    leafDeep: '#4B4B24',
  },
};

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function mixHex(hex: string, targetHex: string, ratio: number): string {
  const c1 = hex.replace('#', '');
  const c2 = targetHex.replace('#', '');
  if (c1.length !== 6 || c2.length !== 6) return hex;
  const r = Math.round(parseInt(c1.slice(0, 2), 16) * (1 - ratio) + parseInt(c2.slice(0, 2), 16) * ratio);
  const g = Math.round(parseInt(c1.slice(2, 4), 16) * (1 - ratio) + parseInt(c2.slice(2, 4), 16) * ratio);
  const b = Math.round(parseInt(c1.slice(4, 6), 16) * (1 - ratio) + parseInt(c2.slice(4, 6), 16) * ratio);
  return `#${clamp(r, 0, 255).toString(16).padStart(2, '0')}${clamp(g, 0, 255)
    .toString(16)
    .padStart(2, '0')}${clamp(b, 0, 255).toString(16).padStart(2, '0')}`;
}

interface EyeShapeMetrics {
  topLiftOuter: number;
  topArch: number;
  botDrop: number;
  innerYOffset: number;
  irisRx: number;
  irisRy: number;
  wingDx: number;
  wingDy: number;
}

function getEyeMetrics(shape: EyeShape, eyeScale: number): EyeShapeMetrics {
  switch (shape) {
    case 'fierce':
      return {
        topLiftOuter: -4.2,
        topArch: -10.6,
        botDrop: 7.4,
        innerYOffset: 2.2,
        irisRx: 9.8 * eyeScale,
        irisRy: 9.4 * eyeScale,
        wingDx: 6.4,
        wingDy: -4.5,
      };
    case 'calm':
      return {
        topLiftOuter: -0.5,
        topArch: -11.5,
        botDrop: 8.7,
        innerYOffset: 1.0,
        irisRx: 10.3 * eyeScale,
        irisRy: 10.3 * eyeScale,
        wingDx: 4.5,
        wingDy: -1.6,
      };
    case 'sharp':
      return {
        topLiftOuter: -2.6,
        topArch: -8.3,
        botDrop: 6.2,
        innerYOffset: 1.6,
        irisRx: 9.4 * eyeScale,
        irisRy: 8.2 * eyeScale,
        wingDx: 7.0,
        wingDy: -3.0,
      };
    case 'bright':
      return {
        topLiftOuter: -1.8,
        topArch: -12.9,
        botDrop: 9.5,
        innerYOffset: 1.4,
        irisRx: 10.8 * eyeScale,
        irisRy: 11.1 * eyeScale,
        wingDx: 5.0,
        wingDy: -2.8,
      };
    case 'fox':
      return {
        topLiftOuter: -5.8,
        topArch: -9.4,
        botDrop: 6.4,
        innerYOffset: 2.8,
        irisRx: 9.5 * eyeScale,
        irisRy: 8.9 * eyeScale,
        wingDx: 7.6,
        wingDy: -5.6,
      };
  }
}

function buildEyeOpeningPath(cx: number, cy: number, side: 'L' | 'R', m: EyeShapeMetrics, scale: number): string {
  const dir = side === 'L' ? -1 : 1;
  const halfW = 16.5 * scale;
  const ix = cx - dir * (halfW * 0.92);
  const ox = cx + dir * (halfW * 1.04);
  const iy = cy + m.innerYOffset * scale;
  const oy = cy + m.topLiftOuter * scale;
  const topY = cy + m.topArch * scale;
  const botY = cy + m.botDrop * scale;
  return `M${ix.toFixed(1)} ${iy.toFixed(1)} C${(cx - dir * halfW * 0.42).toFixed(1)} ${topY.toFixed(1)}, ${(cx + dir * halfW * 0.56).toFixed(1)} ${(topY + m.topLiftOuter * 0.35).toFixed(1)}, ${ox.toFixed(1)} ${oy.toFixed(1)} C${(cx + dir * halfW * 0.65).toFixed(1)} ${botY.toFixed(1)}, ${(cx - dir * halfW * 0.35).toFixed(1)} ${(botY + 0.6).toFixed(1)}, ${ix.toFixed(1)} ${iy.toFixed(1)} Z`;
}

function buildUpperLashPolygon(
  cx: number,
  cy: number,
  side: 'L' | 'R',
  m: EyeShapeMetrics,
  scale: number,
  gender: PlayerGender
): string {
  const dir = side === 'L' ? -1 : 1;
  const halfW = 16.5 * scale;
  const ix = cx - dir * (halfW * 0.96);
  const ox = cx + dir * (halfW * 1.06);
  const iy = cy + m.innerYOffset * scale;
  const oy = cy + m.topLiftOuter * scale;
  const topY = cy + m.topArch * scale;
  const wingFactor = gender === 'male' ? 0.38 : gender === 'nonbinary' ? 0.72 : 1;
  const tipX = ox + dir * (m.wingDx * wingFactor) * scale;
  const tipY = oy + (m.wingDy * wingFactor) * scale;
  const lidLift = gender === 'male' ? 2.2 : 2.9;

  return [
    `M${ix.toFixed(1)} ${(iy + 0.4).toFixed(1)}`,
    `C${(cx - dir * halfW * 0.44).toFixed(1)} ${(topY - lidLift).toFixed(1)}, ${(cx + dir * halfW * 0.58).toFixed(1)} ${(topY + m.topLiftOuter * 0.35 - (lidLift + 0.4)).toFixed(1)}, ${tipX.toFixed(1)} ${tipY.toFixed(1)}`,
    `Q${(ox + dir * 1.8).toFixed(1)} ${(oy + 1.5).toFixed(1)}, ${ox.toFixed(1)} ${(oy + 1.2).toFixed(1)}`,
    `C${(cx + dir * halfW * 0.56).toFixed(1)} ${(topY + m.topLiftOuter * 0.35 + 0.6).toFixed(1)}, ${(cx - dir * halfW * 0.42).toFixed(1)} ${(topY + 0.6).toFixed(1)}, ${ix.toFixed(1)} ${(iy + 0.8).toFixed(1)} Z`,
  ].join(' ');
}

function buildEyebrowPath(side: 'L' | 'R', browTilt: number, gender: PlayerGender): string {
  const tilt = clamp(browTilt, -3, 3);
  const thickness = gender === 'male' ? 4.8 : gender === 'nonbinary' ? 3.8 : 3.2;
  const archOffset = gender === 'male' ? 2.4 : 0;
  if (side === 'L') {
    const innerY = 152 + tilt * 1.8 + archOffset * 0.5;
    const outerY = 150 - tilt * 1.4 + archOffset * 0.3;
    const peakY = (143.8 + archOffset - tilt * 0.5).toFixed(1);
    return `M151 ${outerY.toFixed(1)} Q172 ${peakY}, 191 ${innerY.toFixed(1)} Q172 ${(Number(peakY) + thickness).toFixed(1)}, 151 ${(outerY + 1.7).toFixed(1)} Z`;
  }
  const innerY = 152 + tilt * 1.8 + archOffset * 0.5;
  const outerY = 150 - tilt * 1.4 + archOffset * 0.3;
  const peakY = (143.8 + archOffset - tilt * 0.5).toFixed(1);
  return `M249 ${outerY.toFixed(1)} Q228 ${peakY}, 209 ${innerY.toFixed(1)} Q228 ${(Number(peakY) + thickness).toFixed(1)}, 249 ${(outerY + 1.7).toFixed(1)} Z`;
}

/**
 * High-detail realistic anime character portrait renderer.
 * Features organic scalp hairlines, individually layered flowing locks with contour highlights,
 * tailored clothing with fabric tension folds, top-stitching, metal hardware, and dappled forest light.
 */
export function CharacterPortrait({
  appearance,
  className = '',
  alt = 'Custom anime-style character portrait',
  svgRef,
}: {
  appearance: CustomAppearance;
  className?: string;
  alt?: string;
  svgRef?: RefObject<SVGSVGElement | null>;
}) {
  const gender: PlayerGender = appearance.gender ?? 'female';
  const isMale = gender === 'male';
  const isNonBinary = gender === 'nonbinary';
  const bg = BACKDROPS[appearance.backdrop] ?? BACKDROPS.forest_dawn;
  const ink = '#1E1009';
  const lineInk = '#2B160D';

  const skin = appearance.skinTone;
  const skinLight = mixHex(skin, '#FFF5EA', 0.28);
  const skinShadow = mixHex(skin, '#7A3528', 0.3);
  const skinDeep = mixHex(skin, '#59231B', 0.44);
  const blushColor = mixHex(skin, '#DF5E54', 0.48);
  const lipTint = mixHex(skin, isMale ? '#9D534C' : '#B54E48', 0.4);
  const lipLine = mixHex(skin, '#4B1F1B', 0.56);

  const hair = appearance.hairColor;
  const hairLit = mixHex(hair, '#FFF4DF', 0.24);
  const hairLight = mixHex(hair, '#FFF5E0', 0.42);
  const hairGloss = mixHex(hair, '#FFFFFF', 0.68);
  const hairMidShadow = mixHex(hair, '#1A0C07', 0.24);
  const hairShadow = mixHex(hair, '#140805', 0.42);
  const hairDeep = mixHex(hair, '#0D0503', 0.62);

  const eye = appearance.eyeColor;
  const eyeTopDeep = mixHex(eye, '#0E0709', 0.6);
  const eyeMidRich = mixHex(eye, '#1C0D08', 0.16);
  const eyeBrightBottom = mixHex(eye, '#FFF8CF', 0.58);
  const eyeDeepRim = mixHex(eye, '#0E0708', 0.68);

  const outfit = appearance.outfitColor;
  const outfitLight = mixHex(outfit, '#F4ECD9', 0.26);
  const outfitMidDark = mixHex(outfit, '#18100C', 0.24);
  const outfitDark = mixHex(outfit, '#110A07', 0.48);
  const stitch = mixHex(outfit, '#E8DFC5', 0.42);

  const accent = appearance.accentColor;
  const accentLight = mixHex(accent, '#FFF3D4', 0.25);
  const accentDark = mixHex(accent, '#190F0B', 0.4);

  const scarLight = mixHex(skin, '#FFF4EB', 0.44);
  const scarCore = mixHex(skin, '#8F3E37', 0.55);

  const eyeScale = clamp(appearance.eyeScale ?? 1, 0.85, 1.18);
  const browTilt = clamp(appearance.browTilt ?? 0, -3, 3);
  const blushOpacity = clamp(appearance.blushOpacity ?? (isMale ? 0.16 : 0.26), 0, 0.6);

  const uid = `an-${gender}-${appearance.hairStyle}-${appearance.eyeShape}-${appearance.backdrop}-${hair.replace('#', '')}`;
  const eyeMetrics = getEyeMetrics(appearance.eyeShape, eyeScale);

  const leftEyeCenter = { cx: 173, cy: 174 };
  const rightEyeCenter = { cx: 227, cy: 174 };

  const leftOpening = buildEyeOpeningPath(leftEyeCenter.cx, leftEyeCenter.cy, 'L', eyeMetrics, eyeScale);
  const rightOpening = buildEyeOpeningPath(rightEyeCenter.cx, rightEyeCenter.cy, 'R', eyeMetrics, eyeScale);

  const leftLash = buildUpperLashPolygon(leftEyeCenter.cx, leftEyeCenter.cy, 'L', eyeMetrics, eyeScale, gender);
  const rightLash = buildUpperLashPolygon(rightEyeCenter.cx, rightEyeCenter.cy, 'R', eyeMetrics, eyeScale, gender);

  const mouthSmileOffset = -browTilt * 0.45;
  const faceOutlinePath = isMale
    ? 'M145 148 C145 102, 173 88, 200 88 C227 88, 255 102, 255 148 C255 188, 248 214, 226 234 L210 245 Q200 247 190 245 L174 234 C152 214, 145 188, 145 148 Z'
    : isNonBinary
      ? 'M147 148 C147 102, 174 88, 200 88 C226 88, 253 102, 253 148 C253 188, 246 213, 225 232 C213 242, 206 245, 200 245 C194 245, 187 242, 175 232 C154 213, 147 188, 147 148 Z'
      : 'M148 148 C148 102, 174 88, 200 88 C226 88, 252 102, 252 148 C252 188, 244 212, 224 230 C212 241, 205 245, 200 245 C195 245, 188 241, 176 230 C156 212, 148 188, 148 148 Z';

  return (
    <div
      className={`relative overflow-hidden rounded-[8px] border border-[#8EA862] bg-[#2D3E25] ${className}`}
    >
      <svg
        ref={svgRef}
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 400 400"
        className="block h-full w-full"
        role="img"
        aria-label={alt}
      >
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={bg.skyTop} />
            <stop offset="52%" stopColor={bg.skyMid} />
            <stop offset="100%" stopColor={bg.skyBot} />
          </linearGradient>

          <radialGradient id={`${uid}-sun-bloom`} cx="26%" cy="14%" r="76%">
            <stop offset="0%" stopColor={bg.sun} stopOpacity="0.95" />
            <stop offset="38%" stopColor={bg.sunWarm} stopOpacity="0.45" />
            <stop offset="100%" stopColor={bg.sunWarm} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`${uid}-sunbeam`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={bg.sun} stopOpacity="0.46" />
            <stop offset="65%" stopColor={bg.sun} stopOpacity="0.14" />
            <stop offset="100%" stopColor={bg.sun} stopOpacity="0" />
          </linearGradient>

          <linearGradient id={`${uid}-skin`} x1="0.22" y1="0.05" x2="0.82" y2="0.95">
            <stop offset="0%" stopColor={skinLight} />
            <stop offset="56%" stopColor={skin} />
            <stop offset="100%" stopColor={mixHex(skin, '#7C392C', 0.16)} />
          </linearGradient>

          <linearGradient id={`${uid}-neck`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={skin} />
            <stop offset="100%" stopColor={mixHex(skin, '#7C392C', 0.2)} />
          </linearGradient>

          <linearGradient id={`${uid}-hair-lit`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0%" stopColor={hairLit} />
            <stop offset="52%" stopColor={hair} />
            <stop offset="100%" stopColor={hairMidShadow} />
          </linearGradient>

          <linearGradient id={`${uid}-hair-main`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={mixHex(hair, '#FFF4E0', 0.14)} />
            <stop offset="48%" stopColor={hair} />
            <stop offset="100%" stopColor={hairMidShadow} />
          </linearGradient>

          <linearGradient id={`${uid}-hair-wave`} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor={hair} />
            <stop offset="58%" stopColor={hairShadow} />
            <stop offset="100%" stopColor={hairDeep} />
          </linearGradient>

          <linearGradient id={`${uid}-hair-back`} x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0%" stopColor={hairShadow} />
            <stop offset="100%" stopColor={hairDeep} />
          </linearGradient>

          <linearGradient id={`${uid}-iris`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={eyeTopDeep} />
            <stop offset="30%" stopColor={eyeMidRich} />
            <stop offset="66%" stopColor={eye} />
            <stop offset="92%" stopColor={eyeBrightBottom} />
            <stop offset="100%" stopColor={eyeTopDeep} />
          </linearGradient>

          <linearGradient id={`${uid}-outfit`} x1="0.12" y1="0" x2="0.88" y2="1">
            <stop offset="0%" stopColor={outfitLight} />
            <stop offset="42%" stopColor={outfit} />
            <stop offset="78%" stopColor={outfitMidDark} />
            <stop offset="100%" stopColor={outfitDark} />
          </linearGradient>

          <linearGradient id={`${uid}-strap`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={accentLight} />
            <stop offset="48%" stopColor={accent} />
            <stop offset="100%" stopColor={accentDark} />
          </linearGradient>

          <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF0A8" />
            <stop offset="45%" stopColor="#E4B84F" />
            <stop offset="100%" stopColor="#8E6420" />
          </linearGradient>

          <clipPath id={`${uid}-eye-l`}>
            <path d={leftOpening} />
          </clipPath>
          <clipPath id={`${uid}-eye-r`}>
            <path d={rightOpening} />
          </clipPath>

          <filter id={`${uid}-bg-blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5.5" />
          </filter>
          <filter id={`${uid}-soft-blur`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="8" />
          </filter>
          <filter id={`${uid}-dapple-blur`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
        </defs>

        {/* ============================================================
            1. SUNLIT FOREST GLADE BACKDROP + FOREGROUND BOKEH
            ============================================================ */}
        <rect width="400" height="400" fill={`url(#${uid}-sky)`} />
        <rect width="400" height="400" fill={`url(#${uid}-sun-bloom)`} />

        <g filter={`url(#${uid}-bg-blur)`}>
          <rect x="4" y="-10" width="48" height="420" fill={bg.trunk} opacity="0.52" />
          <rect x="42" y="-10" width="12" height="420" fill={bg.trunkLit} opacity="0.45" />
          <rect x="74" y="-10" width="22" height="420" fill={bg.trunk} opacity="0.28" />
          <rect x="334" y="-10" width="54" height="420" fill={bg.trunk} opacity="0.62" />
          <rect x="326" y="-10" width="12" height="420" fill={bg.trunkLit} opacity="0.42" />
          <rect x="282" y="-10" width="24" height="420" fill={bg.trunk} opacity="0.32" />

          <polygon points="0,0 130,0 320,400 175,400" fill={`url(#${uid}-sunbeam)`} />
          <polygon points="88,0 185,0 390,340 285,360" fill={`url(#${uid}-sunbeam)`} opacity="0.72" />

          <ellipse cx="46" cy="24" rx="84" ry="44" fill={bg.leafDeep} opacity="0.66" />
          <ellipse cx="82" cy="56" rx="64" ry="30" fill={bg.leaf} opacity="0.58" />
          <ellipse cx="352" cy="34" rx="88" ry="48" fill={bg.leafDeep} opacity="0.62" />
          <ellipse cx="310" cy="72" rx="56" ry="26" fill={bg.leaf} opacity="0.5" />
          <ellipse cx="52" cy="316" rx="76" ry="42" fill={bg.leafDeep} opacity="0.48" />
          <ellipse cx="348" cy="322" rx="82" ry="48" fill={bg.leafDeep} opacity="0.52" />

          <circle cx="96" cy="76" r="22" fill={bg.sun} opacity="0.44" />
          <circle cx="138" cy="48" r="14" fill={bg.sun} opacity="0.48" />
          <circle cx="292" cy="112" r="28" fill={bg.sun} opacity="0.32" />
          <circle cx="312" cy="184" r="16" fill={bg.sun} opacity="0.36" />
          <circle cx="72" cy="206" r="15" fill={bg.sun} opacity="0.34" />
        </g>

        <circle cx="92" cy="108" r="3.4" fill={bg.sun} opacity="0.75" />
        <circle cx="114" cy="144" r="2.2" fill={bg.sun} opacity="0.68" />
        <circle cx="288" cy="92" r="3.2" fill={bg.sun} opacity="0.7" />
        <circle cx="318" cy="236" r="2.8" fill={bg.sun} opacity="0.6" />
        <circle cx="64" cy="254" r="2.5" fill={bg.sun} opacity="0.58" />

        {/* ============================================================
            2. OVER-SHOULDER WEAPON
            ============================================================ */}
        {appearance.weapon === 'dagger' && (
          <g transform="translate(106 266) rotate(-36)">
            <rect x="-7" y="-44" width="14" height="58" rx="3.5" fill="#5D3D27" stroke={ink} strokeWidth="1.7" />
            <path d="M-7 -30 L7 -22 M-7 -16 L7 -8 M-7 -2 L7 6 M-7 -22 L7 -30 M-7 -8 L7 -16" stroke="#2D1B10" strokeWidth="1.4" />
            <ellipse cx="0" cy="-46" rx="9" ry="5.5" fill="#C7BEAE" stroke={ink} strokeWidth="1.6" />
            <path d="M-19 14 Q0 21 19 14 L14 22 Q0 26 -14 22 Z" fill="#9BA4AD" stroke={ink} strokeWidth="1.6" />
          </g>
        )}
        {appearance.weapon === 'spear' && (
          <g transform="translate(96 250) rotate(-21)">
            <rect x="-5" y="-120" width="10" height="340" rx="3" fill="#6E472A" stroke={ink} strokeWidth="1.6" />
            <path d="M0 -184 L15 -124 L0 -108 L-15 -124 Z" fill="#D5DCE3" stroke={ink} strokeWidth="1.6" />
            <path d="M0 -182 L0 -112" stroke="#7F8C99" strokeWidth="1.3" />
          </g>
        )}
        {appearance.weapon === 'hatchet' && (
          <g transform="translate(302 266) rotate(28)">
            <rect x="-5" y="-46" width="10" height="160" rx="3" fill="#6D462A" stroke={ink} strokeWidth="1.6" />
            <path d="M-5 -44 L25 -55 Q34 -24 22 -6 L-5 -16 Z" fill="#B5C0C9" stroke={ink} strokeWidth="1.6" />
            <path d="M22 -52 Q30 -25 20 -9" fill="none" stroke="#ECF2F7" strokeWidth="1.6" />
          </g>
        )}
        {appearance.weapon === 'bow' && (
          <g>
            <g transform="translate(108 262) rotate(-32)">
              <rect x="-11" y="-18" width="22" height="60" rx="4" fill="#5B3F29" stroke={ink} strokeWidth="1.6" />
              <path d="M-6 -18 L-9 -38 L-1 -34 Z M4 -18 L7 -42 L11 -30 Z" fill="#E3D7BD" stroke={ink} strokeWidth="1.15" />
            </g>
            <path d="M306 72 C346 144, 344 260, 308 336" fill="none" stroke={ink} strokeWidth="8.8" strokeLinecap="round" />
            <path d="M306 72 C346 144, 344 260, 308 336" fill="none" stroke="#784C2B" strokeWidth="5.6" strokeLinecap="round" />
            <line x1="306" y1="74" x2="308" y2="334" stroke="#EFE6D0" strokeWidth="1.3" />
          </g>
        )}

        {/* ============================================================
            3. BACK HAIR MASSES (high-volume anime silhouettes behind ears & shoulders)
            ============================================================ */}
        {appearance.hairStyle === 'long_wavy' && (
          <g>
            {/* Full cascading wave mass behind neck & shoulders */}
            <path
              d="M126 106 C104 148, 92 222, 64 296 C78 286, 86 276, 92 266 C80 310, 74 358, 92 396 L102 366 C104 386, 110 398, 118 404 L284 404 C292 394, 298 380, 302 364 L314 394 C328 352, 318 306, 308 266 C314 278, 324 286, 336 292 C308 222, 296 148, 274 106 C250 56, 150 56, 126 106 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            <path
              d="M122 146 C106 196, 88 264, 98 332 C106 306, 114 278, 120 250 C114 294, 116 346, 134 388 C134 344, 138 294, 144 238 Z"
              fill={`url(#${uid}-hair-wave)`}
              stroke={ink}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path
              d="M278 146 C294 196, 312 264, 302 332 C294 306, 286 278, 280 250 C286 294, 284 346, 266 388 C266 344, 262 294, 256 238 Z"
              fill={`url(#${uid}-hair-wave)`}
              stroke={ink}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
            <path d="M110 218 C102 252, 98 286, 102 318 M290 218 C298 252, 302 286, 298 318" fill="none" stroke={hairLight} strokeWidth="2.4" strokeLinecap="round" opacity="0.34" />
            <path d="M112 246 C106 286, 104 326, 114 366 M126 274 C124 316, 128 354, 134 390 M288 246 C294 286, 296 326, 286 366 M274 274 C276 316, 272 354, 266 390" fill="none" stroke={ink} strokeWidth="1" opacity="0.72" />
          </g>
        )}

        {appearance.hairStyle === 'wolf_cut' && (
          <g>
            {/* Shaggy outward-flaring layered mullet & neck tips */}
            <path
              d="M128 112 C112 150, 108 196, 98 232 L114 226 C102 262, 90 290, 78 314 C100 304, 114 294, 124 278 C116 308, 112 332, 118 352 C132 328, 140 298, 146 272 L254 272 C260 298, 268 328, 282 352 C288 332, 284 308, 276 278 C286 294, 300 304, 322 314 C310 290, 298 262, 286 226 L302 232 C292 196, 288 150, 272 112 C250 56, 150 56, 128 112 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M120 228 C110 260, 100 288, 92 308 M280 228 C290 260, 300 288, 308 308" fill="none" stroke={ink} strokeWidth="1.15" />
          </g>
        )}

        {appearance.hairStyle === 'hime_straight' && (
          <g>
            {/* Sleek straight flowing curtain behind back & shoulders */}
            <path
              d="M132 104 C118 158, 112 246, 104 398 L296 398 C288 246, 282 158, 268 104 C248 56, 152 56, 132 104 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.65"
            />
            <path d="M124 220 L118 394 M276 220 L282 394" fill="none" stroke={ink} strokeWidth="1.05" opacity="0.65" />
            <path d="M118 278 L114 358 M282 278 L286 358" fill="none" stroke={hairLight} strokeWidth="2.4" strokeLinecap="round" opacity="0.28" />
          </g>
        )}

        {appearance.hairStyle === 'braid' && (
          <g>
            <path
              d="M134 106 C116 154, 118 214, 132 252 L144 236 Q200 278 256 236 L268 252 C282 214, 284 154, 266 106 C244 58, 156 58, 134 106 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path d="M128 224 C116 248, 118 266, 128 278 M272 224 C284 248, 282 266, 272 278" fill="none" stroke={ink} strokeWidth="1.1" />
          </g>
        )}

        {appearance.hairStyle === 'ponytail' && (
          <g>
            <path
              d="M142 146 C106 154, 66 196, 50 260 C68 244, 82 232, 92 224 C72 262, 66 292, 66 322 C84 300, 96 282, 108 264 C100 296, 98 322, 104 344 C120 314, 132 278, 140 244 C148 214, 152 192, 154 180 Z"
              fill={`url(#${uid}-hair-wave)`}
              stroke={ink}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M134 166 C104 192, 86 232, 76 288 M142 180 C120 214, 110 256, 106 306" fill="none" stroke={ink} strokeWidth="1.1" />
            <path d="M124 172 C98 198, 86 226, 80 254" fill="none" stroke={hairLight} strokeWidth="2.6" strokeLinecap="round" opacity="0.58" />
            <rect x="136" y="156" width="12" height="18" rx="4" fill={accent} stroke={ink} strokeWidth="1.4" transform="rotate(-18 142 165)" />
            <path
              d="M134 112 C132 62, 268 62, 266 112 C264 166, 252 204, 240 222 L160 222 C148 204, 136 166, 134 112 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.6"
            />
          </g>
        )}

        {appearance.hairStyle === 'twin_tails' && (
          <g>
            {/* Dynamic twin tails flaring symmetrically from behind ears */}
            <path
              d="M132 180 C102 188, 72 228, 60 296 C74 280, 84 270, 92 262 C82 302, 80 342, 94 378 C108 346, 118 308, 124 274 C132 238, 138 208, 144 194 Z"
              fill={`url(#${uid}-hair-wave)`}
              stroke={ink}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M268 180 C298 188, 328 228, 340 296 C326 280, 316 270, 308 262 C318 302, 320 342, 306 378 C292 346, 282 308, 276 274 C268 238, 262 208, 256 194 Z"
              fill={`url(#${uid}-hair-wave)`}
              stroke={ink}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <ellipse cx="132" cy="190" rx="6" ry="9" fill={accent} stroke={ink} strokeWidth="1.4" transform="rotate(-14 132 190)" />
            <ellipse cx="268" cy="190" rx="6" ry="9" fill={accent} stroke={ink} strokeWidth="1.4" transform="rotate(14 268 190)" />
            <path
              d="M134 112 C132 62, 268 62, 266 112 C264 166, 252 204, 240 222 L160 222 C148 204, 136 166, 134 112 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.6"
            />
          </g>
        )}

        {appearance.hairStyle === 'locs' && (
          <g>
            {[
              'M134 98 C114 156, 94 242, 80 324 C88 332, 98 330, 100 322 C114 244, 128 172, 146 116 Z',
              'M146 108 C128 180, 114 258, 104 340 C112 348, 122 346, 124 338 C132 258, 142 186, 158 126 Z',
              'M266 98 C286 156, 306 242, 320 324 C312 332, 302 330, 300 322 C286 244, 272 172, 254 116 Z',
              'M254 108 C272 180, 286 258, 296 340 C288 348, 278 346, 276 338 C268 258, 258 186, 242 126 Z',
            ].map((d, idx) => (
              <path key={idx} d={d} fill={`url(#${uid}-hair-back)`} stroke={ink} strokeWidth="1.55" strokeLinejoin="round" />
            ))}
            <rect x="88" y="268" width="14" height="6.5" rx="2" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="1.15" transform="rotate(8 95 271)" />
            <rect x="298" y="256" width="14" height="6.5" rx="2" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="1.15" transform="rotate(-8 305 259)" />
          </g>
        )}

        {appearance.hairStyle === 'messy_bun' && (
          <g>
            {/* Large voluminous high anime top bun */}
            <path
              d="M162 66 C148 22, 252 22, 238 66 C254 60, 258 78, 236 86 L164 86 C142 78, 146 60, 162 66 Z"
              fill={`url(#${uid}-hair-wave)`}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path d="M170 46 Q200 34 230 46 M166 64 Q200 52 234 64" fill="none" stroke={ink} strokeWidth="1.15" />
            <path d="M158 46 C142 38, 134 52, 146 62 M242 46 C258 38, 266 52, 254 62" fill="none" stroke={ink} strokeWidth="1.15" strokeLinecap="round" />
            <path d="M172 78 Q200 84 228 78" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" />
            <path
              d="M134 112 C132 62, 268 62, 266 112 C264 166, 252 204, 240 222 L160 222 C148 204, 136 166, 134 112 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path d="M142 212 C130 230, 134 248, 146 254 M258 212 C270 230, 266 248, 254 254" fill="none" stroke={ink} strokeWidth="1.2" />
          </g>
        )}

        {appearance.hairStyle === 'samurai_knot' && (
          <g>
            {/* High tied warrior ponytail behind crown */}
            <path
              d="M170 52 C142 36, 114 48, 96 86 C112 78, 124 72, 136 70 C116 96, 108 124, 108 154 C124 132, 138 112, 152 94 C156 112, 158 130, 162 148 C172 120, 182 94, 188 64 Z"
              fill={`url(#${uid}-hair-wave)`}
              stroke={ink}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path
              d="M182 54 C180 28, 220 28, 218 54 C228 60, 224 72, 200 72 C176 72, 172 60, 182 54 Z"
              fill={`url(#${uid}-hair-main)`}
              stroke={ink}
              strokeWidth="1.55"
            />
            <rect x="176" y="64" width="48" height="8" rx="3" fill={accent} stroke={ink} strokeWidth="1.35" />
            <path
              d="M134 112 C134 62, 266 62, 266 112 L264 188 L244 218 L156 218 L136 188 Z"
              fill={`url(#${uid}-hair-back)`}
              stroke={ink}
              strokeWidth="1.55"
            />
          </g>
        )}

        {(appearance.hairStyle === 'short' ||
          appearance.hairStyle === 'undercut' ||
          appearance.hairStyle === 'curtain_part') && (
          <path
            d={
              appearance.hairStyle === 'curtain_part'
                ? 'M130 112 C128 58, 272 58, 270 112 L274 186 L256 226 L236 228 L164 228 L144 226 L126 186 Z'
                : 'M134 112 C134 60, 266 60, 266 112 L268 172 L254 202 L262 220 L242 230 L236 214 L164 214 L158 230 L138 220 L146 202 L132 172 Z'
            }
            fill={`url(#${uid}-hair-back)`}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        )}

        {appearance.accessory === 'hood' && (
          <path
            d="M104 334 C88 242, 114 114, 148 82 C172 60, 228 60, 252 82 C286 114, 312 242, 296 334 Z"
            fill={outfitDark}
            stroke={ink}
            strokeWidth="1.8"
          />
        )}

        {/* ============================================================
            4. ANIME NECK, CLAVICLES & SHOULDERS (GENDER-TAILORED)
            ============================================================ */}
        <path
          d={
            isMale
              ? 'M175 230 L174 298 Q200 315 226 298 L225 230 Z'
              : 'M180 232 L180 296 Q200 314 220 296 L220 232 Z'
          }
          fill={`url(#${uid}-neck)`}
          stroke={ink}
          strokeWidth="1.6"
        />
        <path
          d={
            isMale
              ? 'M176 234 C188 255, 212 255, 224 234 L224 259 C211 273, 189 273, 176 259 Z'
              : 'M181 236 C190 254, 210 254, 219 236 L219 258 C209 272, 191 272, 181 258 Z'
          }
          fill={skinShadow}
        />
        <path d="M187 264 Q194 282 196 292 M213 264 Q206 282 204 292" fill="none" stroke={skinShadow} strokeWidth="1.15" strokeLinecap="round" opacity="0.76" />
        {isMale && (
          <path d="M196 266 Q200 272 204 266" fill="none" stroke={skinShadow} strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
        )}

        <path
          d={
            isMale
              ? 'M52 400 C68 322, 102 300, 146 292 L175 284 C190 302, 210 302, 225 284 L254 292 C298 300, 332 322, 348 400 Z'
              : 'M70 400 C84 330, 112 308, 152 297 L180 286 C192 301, 208 301, 220 286 L248 297 C288 308, 316 330, 330 400 Z'
          }
          fill={`url(#${uid}-skin)`}
          stroke={ink}
          strokeWidth="1.75"
        />
        <path d="M162 316 Q184 323 197 321 M203 321 Q216 323 238 316" fill="none" stroke={skinShadow} strokeWidth="1.45" strokeLinecap="round" />
        <ellipse cx="182" cy="316" rx="12" ry="3" fill={skinLight} opacity="0.58" />
        <ellipse cx="218" cy="316" rx="12" ry="3" fill={skinLight} opacity="0.58" />
        <path d="M96 350 Q120 330 132 398 L78 398 Z" fill={skinShadow} opacity="0.24" />
        <path d="M304 350 Q280 330 268 398 L322 398 Z" fill={skinShadow} opacity="0.24" />

        {/* ============================================================
            5. REALISTIC DETAILED ANIME CLOTHING & HARDWARE
            ============================================================ */}
        {appearance.outfitStyle === 'leather_jacket' && (
          <g>
            {/* Inner olive/henley tee with realistic neckline fold */}
            <path d="M166 296 L234 296 L224 400 L176 400 Z" fill="#464E3A" stroke={ink} strokeWidth="1.5" />
            <path d="M174 310 Q200 326 226 310" fill="none" stroke="#2D3324" strokeWidth="1.8" />
            <path d="M176 314 Q200 330 224 314" fill="none" stroke="#6E785D" strokeWidth="1" opacity="0.7" />
            {/* Left Jacket Body + Folded Collar + Arm Creases */}
            <path
              d="M68 400 C82 328, 114 306, 152 294 L172 286 L195 400 Z"
              fill={`url(#${uid}-outfit)`}
              stroke={ink}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              d="M332 400 C318 328, 286 306, 248 294 L228 286 L205 400 Z"
              fill={`url(#${uid}-outfit)`}
              stroke={ink}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            {/* Shoulder yolk seams & natural tension folds */}
            <path d="M98 332 Q128 320 154 312 M302 332 Q272 320 246 312" fill="none" stroke={stitch} strokeWidth="1" strokeDasharray="2.5 2.5" opacity="0.7" />
            <path d="M112 346 Q134 362 146 394 M124 362 Q136 376 140 398 M288 346 Q266 362 254 394 M276 362 Q264 376 260 398" fill="none" stroke={outfitDark} strokeWidth="1.5" strokeLinecap="round" />
            {/* Sculpted storm collar flaps + sunlit upper edge + brass snaps */}
            <path d="M148 296 L165 266 L186 286 L174 338 L158 320 Z" fill={outfitDark} stroke={ink} strokeWidth="1.55" strokeLinejoin="round" />
            <path d="M252 296 L235 266 L214 286 L226 338 L242 320 Z" fill={outfitDark} stroke={ink} strokeWidth="1.55" strokeLinejoin="round" />
            <path d="M165 268 L184 286 M235 268 L216 286" fill="none" stroke={outfitLight} strokeWidth="1.2" opacity="0.6" />
            <circle cx="165" cy="279" r="2.6" fill="#C7CFD6" stroke={ink} strokeWidth="1" />
            <circle cx="235" cy="279" r="2.6" fill="#C7CFD6" stroke={ink} strokeWidth="1" />
            {/* Metallic zipper & dangling pull tab */}
            <path d="M180 338 L197 400" stroke="#9AA5AE" strokeWidth="3.2" />
            <path d="M180 338 L197 400" stroke="#E4ECF2" strokeWidth="2.2" strokeDasharray="1.8 2.2" />
            <rect x="177" y="346" width="5" height="9" rx="1.5" fill="#D4DDE4" stroke={ink} strokeWidth="1" transform="rotate(-12 179 350)" />
            {/* Stitched cross ranger strap + metal buckle */}
            <path d="M132 301 L242 400 L264 400 L149 295 Z" fill={`url(#${uid}-strap)`} stroke={ink} strokeWidth="1.5" />
            <path d="M138 300 L250 400 M144 297 L258 400" fill="none" stroke={accentDark} strokeWidth="0.95" strokeDasharray="3.2 2.4" />
            <rect x="172" y="336" width="14" height="10" rx="2" fill="none" stroke="#E5C567" strokeWidth="2" transform="rotate(42 179 341)" />
          </g>
        )}

        {appearance.outfitStyle === 'ranger_cloak' && (
          <g>
            {/* Under-tunic + laced placket + leather cross harnesses */}
            <path d="M168 296 L232 296 L228 400 L172 400 Z" fill="#DDD2B4" stroke={ink} strokeWidth="1.5" />
            <path d="M190 326 L210 338 M210 326 L190 338 M190 342 L210 354 M210 342 L190 354" fill="none" stroke="#5A3A24" strokeWidth="1.5" />
            <path d="M154 322 L236 400 L254 400 L169 318 Z" fill={`url(#${uid}-strap)`} stroke={ink} strokeWidth="1.35" />
            <path d="M246 322 L164 400 L146 400 L231 318 Z" fill={`url(#${uid}-strap)`} stroke={ink} strokeWidth="1.35" />
            {/* Heavy folded cloak with cowl drape */}
            <path
              d="M64 400 C78 322, 114 292, 152 286 C176 318, 224 318, 248 286 C286 292, 322 322, 336 400 L250 400 C236 354, 220 328, 200 328 C180 328, 164 354, 150 400 Z"
              fill={`url(#${uid}-outfit)`}
              stroke={ink}
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            {/* Deep fabric folds & stitched outer hem */}
            <path d="M134 296 C164 328, 236 328, 266 296" fill="none" stroke={outfitDark} strokeWidth="2.8" strokeLinecap="round" />
            <path d="M132 302 C164 334, 236 334, 268 302" fill="none" stroke={outfitLight} strokeWidth="1.2" opacity="0.55" />
            <path d="M114 330 C124 356, 130 378, 134 398 M96 354 C106 372, 112 386, 114 398 M286 330 C276 356, 270 378, 266 398 M304 354 C294 372, 288 386, 286 398" fill="none" stroke={outfitDark} strokeWidth="1.6" />
            <path d="M150 398 C164 354, 180 328, 200 328 C220 328, 236 354, 250 398" fill="none" stroke={stitch} strokeWidth="1.1" strokeDasharray="3 2.5" />
            {/* Cast-gold sculpted Tiger-Fang Cloak Clasp */}
            <path
              d="M183 319 Q200 310 217 319 L213 333 L206 327 L200 338 L194 327 L187 333 Z"
              fill={`url(#${uid}-gold)`}
              stroke={ink}
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
            <circle cx="200" cy="321" r="2.2" fill="#FFF7C8" />
          </g>
        )}

        {appearance.outfitStyle === 'field_vest' && (
          <g>
            {/* Ribbed olive inner Henley shirt */}
            <path d="M148 302 L252 302 L248 400 L152 400 Z" fill="#4B593E" stroke={ink} strokeWidth="1.55" />
            <path d="M172 302 L200 344 L228 302" fill="none" stroke="#283121" strokeWidth="2" />
            <path d="M175 304 L200 340 L225 304" fill="none" stroke="#7A8A69" strokeWidth="1.1" opacity="0.6" />
            <path d="M200 344 L200 398" stroke="#283121" strokeWidth="1.5" />
            {/* Structured multi-pocket utility vest panels */}
            <path d="M112 400 C116 340, 124 304, 142 294 L174 286 L186 400 Z" fill={`url(#${uid}-outfit)`} stroke={ink} strokeWidth="1.65" />
            <path d="M288 400 C284 340, 276 304, 258 294 L226 286 L214 400 Z" fill={`url(#${uid}-outfit)`} stroke={ink} strokeWidth="1.65" />
            {/* Sculpted stand collar + double stitching */}
            <path d="M144 294 L158 268 L178 288 L170 318 Z" fill={outfitDark} stroke={ink} strokeWidth="1.5" />
            <path d="M256 294 L242 268 L222 288 L230 318 Z" fill={outfitDark} stroke={ink} strokeWidth="1.5" />
            {/* Shoulder yoke straps & D-rings (like Ebony Hero / Blaze) */}
            <path d="M132 300 L148 332 L160 328 L146 294 Z" fill={outfitMidDark} stroke={ink} strokeWidth="1.3" />
            <path d="M268 300 L252 332 L240 328 L254 294 Z" fill={outfitMidDark} stroke={ink} strokeWidth="1.3" />
            <circle cx="152" cy="332" r="5" fill="none" stroke="#C5CFD6" strokeWidth="2.2" />
            <circle cx="248" cy="332" r="5" fill="none" stroke="#C5CFD6" strokeWidth="2.2" />
            {/* Bellows chest pockets with snap-button flaps */}
            <rect x="128" y="346" width="40" height="38" rx="4" fill={outfitMidDark} stroke={ink} strokeWidth="1.4" />
            <path d="M128 358 L148 362 L168 358" fill={outfitDark} stroke={ink} strokeWidth="1.2" />
            <circle cx="148" cy="355" r="2" fill="#C9D2D8" stroke={ink} strokeWidth="0.8" />
            <rect x="232" y="346" width="40" height="38" rx="4" fill={outfitMidDark} stroke={ink} strokeWidth="1.4" />
            <path d="M232 358 L252 362 L272 358" fill={outfitDark} stroke={ink} strokeWidth="1.2" />
            <circle cx="252" cy="355" r="2" fill="#C9D2D8" stroke={ink} strokeWidth="0.8" />
            <path d="M174 294 L182 398 M226 294 L218 398" fill="none" stroke={stitch} strokeWidth="1" strokeDasharray="3 2.5" opacity="0.7" />
          </g>
        )}

        {appearance.outfitStyle === 'fur_mantle' && (
          <g>
            {/* Heavy stitched leather jerkin underneath */}
            <path d="M72 400 C86 328, 120 304, 158 296 L242 296 C280 304, 314 328, 328 400 Z" fill={`url(#${uid}-outfit)`} stroke={ink} strokeWidth="1.75" />
            <path d="M180 350 L200 398 M220 350 L200 398" fill="none" stroke={outfitDark} strokeWidth="1.8" />
            <path d="M120 342 Q144 366 154 398 M280 342 Q256 366 246 398" fill="none" stroke={stitch} strokeWidth="1.1" strokeDasharray="3 2.5" />
            {/* Layered realistic fur tufts (dark base pelt -> mid tufted locks -> soft cream outer guard hairs) */}
            <path
              d="M108 332 C112 310, 122 296, 134 286 L146 296 L158 278 L174 292 L188 276 L200 292 L212 276 L226 292 L242 278 L254 296 L266 286 C278 296, 288 310, 292 332 L276 344 L264 334 L250 352 L236 338 L220 356 L200 342 L180 356 L164 338 L150 352 L136 334 L124 344 Z"
              fill="#6A4D33"
              stroke={ink}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path
              d="M124 326 L138 302 L152 314 L168 294 L184 312 L200 298 L216 312 L232 294 L248 314 L262 302 L276 326 L256 336 L236 326 L218 342 L200 328 L182 342 L164 326 L144 336 Z"
              fill="#977652"
              stroke="#4B3420"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M136 314 L148 332 M166 306 L176 328 M200 308 L200 330 M234 306 L224 328 M264 314 L252 332" stroke="#D5BC98" strokeWidth="1.1" opacity="0.65" strokeLinecap="round" />
            <path d="M168 336 Q200 362 232 336" fill="none" stroke={`url(#${uid}-strap)`} strokeWidth="4" />
            <circle cx="200" cy="349" r="5" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="1.2" />
          </g>
        )}

        {appearance.outfitStyle === 'hunter_coat' && (
          <g>
            {/* Layered cream inner shirt with subtle folded collar */}
            <path d="M166 294 L234 294 L224 400 L176 400 Z" fill="#EAE2CC" stroke={ink} strokeWidth="1.5" />
            <path d="M180 296 L200 332 L220 296" fill="none" stroke="#B6AB90" strokeWidth="1.4" />
            <path
              d={
                isMale
                  ? 'M54 400 C70 320, 106 298, 150 290 L250 290 C294 298, 330 320, 346 400 Z'
                  : 'M70 400 C84 326, 114 302, 154 292 L246 292 C286 302, 316 326, 330 400 Z'
              }
              fill={`url(#${uid}-outfit)`}
              stroke={ink}
              strokeWidth="1.75"
            />
            {/* Open tailored lapels & inner shirt exposure */}
            <path d="M168 292 L200 374 L232 292 L218 292 L200 344 L182 292 Z" fill="#E6DEC7" stroke={ink} strokeWidth="1.35" />
            <path d="M148 294 L164 268 L182 302 L192 368 L170 358 Z" fill={outfitDark} stroke={ink} strokeWidth="1.55" strokeLinejoin="round" />
            <path d="M252 294 L236 268 L218 302 L208 368 L230 358 Z" fill={outfitDark} stroke={ink} strokeWidth="1.55" strokeLinejoin="round" />
            {/* Trim piping, brass buttons & shoulder tension folds */}
            <path d="M154 308 L174 382 M246 308 L226 382" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            <circle cx="170" cy="346" r="3" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="0.9" />
            <circle cx="230" cy="346" r="3" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="0.9" />
            <path d="M104 334 Q130 350 144 396 M296 334 Q270 350 256 396" fill="none" stroke={outfitDark} strokeWidth="1.45" />
          </g>
        )}

        {appearance.outfitStyle === 'forest_tunic' && (
          <g>
            {/* Cream linen inner shirt */}
            <path d="M162 294 L238 294 L228 400 L172 400 Z" fill="#EFE8D4" stroke={ink} strokeWidth="1.5" />
            {/* Tailored Ranger Forest Tunic with draped shoulder shawl */}
            <path
              d={
                isMale
                  ? 'M58 400 C74 322, 108 298, 152 292 L176 286 L200 326 L224 286 L248 292 C292 298, 326 322, 342 400 Z'
                  : 'M72 400 C86 328, 118 302, 156 294 L178 288 L200 328 L222 288 L244 294 C282 302, 314 328, 328 400 Z'
              }
              fill={`url(#${uid}-outfit)`}
              stroke={ink}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            {/* Embroidered gold/ochre V-trim & laced placket */}
            <path d="M174 292 L200 338 L226 292" fill="none" stroke={accent} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M176 294 L200 336 L224 294" fill="none" stroke={accentLight} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.8" />
            <path d="M193 338 L207 348 M207 338 L193 348 M193 350 L207 360 M207 350 L193 360" fill="none" stroke={ink} strokeWidth="1.5" />
            {/* Layered diagonal leather sash + shoulder scarf fold */}
            <path d="M116 324 C156 350, 244 350, 284 324 L276 346 C236 372, 164 372, 124 346 Z" fill={`url(#${uid}-strap)`} stroke={ink} strokeWidth="1.45" />
            <path d="M136 336 Q200 364 264 336" fill="none" stroke={accentDark} strokeWidth="1.3" opacity="0.7" />
            <path d="M110 344 Q130 366 138 398 M290 344 Q270 366 262 398" fill="none" stroke={outfitDark} strokeWidth="1.5" />
            <circle cx="200" cy="355" r="5" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="1.2" />
          </g>
        )}

        {/* ============================================================
            6. NECK ACCESSORIES
            ============================================================ */}
        {appearance.accessory === 'bandana' && (
          <g>
            <path
              d="M156 286 Q200 318 244 286 L240 320 L200 360 L160 320 Z"
              fill={`url(#${uid}-strap)`}
              stroke={ink}
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M170 302 Q200 324 230 302 M176 314 Q200 336 224 314 M186 330 Q200 344 214 330" fill="none" stroke={accentDark} strokeWidth="1.4" />
            <path d="M240 296 C264 290, 276 282, 284 276 C272 298, 256 308, 240 308 Z" fill={accent} stroke={ink} strokeWidth="1.5" />
            <circle cx="240" cy="302" r="6" fill={accentDark} stroke={ink} strokeWidth="1.4" />
          </g>
        )}

        {appearance.accessory === 'tiger_pendant' && (
          <g>
            <path d="M166 294 C180 336, 220 336, 234 294" fill="none" stroke="#2D1B12" strokeWidth="2.3" />
            {[
              [180, 314, 10, 12],
              [190, 323, 12, 4],
              [200, 326, 17, 0],
              [210, 323, 12, -4],
              [220, 314, 10, -12],
            ].map(([cx, cy, len, rot], idx) => (
              <g key={idx} transform={`rotate(${rot} ${cx} ${cy})`}>
                <path
                  d={`M${cx - 3.6} ${cy} Q${cx} ${cy + len} ${cx} ${cy + len + 4} Q${cx + 1.5} ${cy + len * 0.6} ${cx + 3.6} ${cy} Z`}
                  fill="#F4ECD6"
                  stroke={ink}
                  strokeWidth="1.25"
                />
                <circle cx={cx} cy={cy} r="2.2" fill="#8B6E4C" stroke={ink} strokeWidth="0.9" />
              </g>
            ))}
          </g>
        )}

        {/* ============================================================
            7. EARS & FACE CONTOUR
            ============================================================ */}
        <g>
          <path d="M148 173 C136 173, 136 196, 149 204 Z" fill={skin} stroke={ink} strokeWidth="1.6" />
          <path d="M145 180 C140 182, 141 193, 146 196" fill="none" stroke={skinShadow} strokeWidth="1.25" strokeLinecap="round" />
          <path d="M252 173 C264 173, 264 196, 251 204 Z" fill={skin} stroke={ink} strokeWidth="1.6" />
          <path d="M255 180 C260 182, 259 193, 254 196" fill="none" stroke={skinShadow} strokeWidth="1.25" strokeLinecap="round" />
        </g>

        {appearance.accessory === 'ear_rings' && (
          <g>
            <circle cx="141" cy="211" r="8.5" fill="none" stroke={ink} strokeWidth="3.4" />
            <circle cx="141" cy="211" r="8.5" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="2.1" />
            <circle cx="259" cy="211" r="8.5" fill="none" stroke={ink} strokeWidth="3.4" />
            <circle cx="259" cy="211" r="8.5" fill="none" stroke={`url(#${uid}-gold)`} strokeWidth="2.1" />
          </g>
        )}

        <path
          d={faceOutlinePath}
          fill={`url(#${uid}-skin)`}
          stroke={ink}
          strokeWidth="1.75"
          strokeLinejoin="round"
        />

        {appearance.stubble && (
          <g opacity="0.34" fill={hairDeep}>
            <path d="M168 214 C174 234, 190 243, 200 243 C210 243, 226 234, 232 214 C226 226, 212 232, 200 232 C188 232, 174 226, 168 214 Z" />
            <path d="M188 211 Q200 207 212 211" fill="none" stroke={hairDeep} strokeWidth="1.8" strokeDasharray="1.5 2" />
            <path d="M174 226 L176 228 M182 232 L184 234 M192 237 L194 239 M200 238 L201 240 M208 237 L210 239 M218 232 L220 234 M226 226 L228 228" stroke={hairDeep} strokeWidth="1.1" strokeLinecap="round" />
          </g>
        )}

        <path d="M242 158 C246 188, 238 214, 212 238 C226 226, 236 204, 242 158 Z" fill={skinShadow} opacity="0.22" />

        {appearance.hairStyle !== 'shaved' && (
          <path
            d="M150 132 Q200 150 250 132 Q248 102 200 94 Q152 102 150 132 Z"
            fill={skinShadow}
            opacity="0.2"
            filter={`url(#${uid}-dapple-blur)`}
          />
        )}

        <g filter={`url(#${uid}-soft-blur)`} opacity={blushOpacity}>
          <ellipse cx="168" cy="196" rx="16" ry="8" fill={blushColor} />
          <ellipse cx="232" cy="196" rx="16" ry="8" fill={blushColor} />
          <ellipse cx="200" cy="190" rx="8" ry="6" fill={blushColor} opacity="0.6" />
        </g>

        {blushOpacity > 0.14 && (
          <g stroke={lipTint} strokeWidth="1" strokeLinecap="round" opacity={Math.min(0.65, blushOpacity * 1.45)}>
            <line x1="158" y1="199" x2="162" y2="194" />
            <line x1="164" y1="199" x2="168" y2="194" />
            <line x1="232" y1="199" x2="236" y2="194" />
            <line x1="238" y1="199" x2="242" y2="194" />
          </g>
        )}

        {appearance.accessory === 'war_paint' && (
          <g fill={accent} opacity="0.88">
            <path d="M152 192 L176 196 L173 201 L151 197 Z" />
            <path d="M153 200 L171 203 L169 207 L152 204 Z" />
            <path d="M248 192 L224 196 L227 201 L249 197 Z" />
            <path d="M247 200 L229 203 L231 207 L248 204 Z" />
          </g>
        )}

        {/* ============================================================
            8. MULTI-LAYERED ANIME EYES & BROWS
            ============================================================ */}
        {/* Left Eye */}
        <g>
          <g clipPath={`url(#${uid}-eye-l)`}>
            <rect x="145" y="150" width="56" height="48" fill="#FAF7F2" />
            <path d="M148 156 Q173 166 196 158 L196 171 Q173 175 148 168 Z" fill="#D5CCC5" opacity="0.74" />
            <ellipse cx={leftEyeCenter.cx + 0.5} cy={leftEyeCenter.cy + 0.5} rx={eyeMetrics.irisRx} ry={eyeMetrics.irisRy} fill={`url(#${uid}-iris)`} stroke={eyeDeepRim} strokeWidth="1.25" />
            <ellipse cx={leftEyeCenter.cx + 0.5} cy={leftEyeCenter.cy + 1.5} rx={eyeMetrics.irisRx * 0.72} ry={eyeMetrics.irisRy * 0.72} fill="none" stroke={eyeBrightBottom} strokeWidth="1.5" strokeDasharray="1.8 2.1" opacity="0.52" />
            <ellipse cx={leftEyeCenter.cx + 0.5} cy={leftEyeCenter.cy + 0.6} rx={eyeMetrics.irisRx * 0.42} ry={eyeMetrics.irisRy * 0.46} fill="#190E09" />
            <path d={`M${leftEyeCenter.cx - 14} ${leftEyeCenter.cy - 12} H${leftEyeCenter.cx + 14} V${leftEyeCenter.cy - 3} Q${leftEyeCenter.cx} ${leftEyeCenter.cy - 1} ${leftEyeCenter.cx - 14} ${leftEyeCenter.cy - 3} Z`} fill={eyeTopDeep} opacity="0.5" />
            <circle cx={leftEyeCenter.cx - 3.6 * eyeScale} cy={leftEyeCenter.cy - 3.1 * eyeScale} r={2.9 * eyeScale} fill="#FFFFFF" />
            <circle cx={leftEyeCenter.cx + 3.4 * eyeScale} cy={leftEyeCenter.cy + 2.8 * eyeScale} r={1.35 * eyeScale} fill="#FFF8D8" opacity="0.96" />
          </g>
          <path d={`M${(leftEyeCenter.cx - 12 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy - 11.2 * eyeScale + eyeMetrics.topLiftOuter * 0.4).toFixed(1)} Q${leftEyeCenter.cx} ${(leftEyeCenter.cy + eyeMetrics.topArch * eyeScale - 4.4).toFixed(1)} ${(leftEyeCenter.cx + 12 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy - 9.4 * eyeScale).toFixed(1)}`} fill="none" stroke={skinShadow} strokeWidth="1.05" strokeLinecap="round" />
          <path d={leftLash} fill={ink} />
          <path d={`M${(leftEyeCenter.cx - 17 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.topLiftOuter * eyeScale - 1).toFixed(1)} L${(leftEyeCenter.cx - 21 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.topLiftOuter * eyeScale - 3.5).toFixed(1)}`} stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M${(leftEyeCenter.cx - 12 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 0.5).toFixed(1)} Q${leftEyeCenter.cx} ${(leftEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 1.8).toFixed(1)} ${(leftEyeCenter.cx + 9 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 0.4).toFixed(1)}`} fill="none" stroke={lineInk} strokeWidth="1" strokeLinecap="round" opacity="0.72" />
          <path d={`M${(leftEyeCenter.cx - 10 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 0.8).toFixed(1)} L${(leftEyeCenter.cx - 11.8 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 3.2).toFixed(1)} M${(leftEyeCenter.cx - 6 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 1.4).toFixed(1)} L${(leftEyeCenter.cx - 7.4 * eyeScale).toFixed(1)} ${(leftEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 3.6).toFixed(1)}`} stroke={lineInk} strokeWidth="0.95" strokeLinecap="round" />
        </g>

        {/* Right Eye */}
        <g>
          <g clipPath={`url(#${uid}-eye-r)`}>
            <rect x="199" y="150" width="56" height="48" fill="#FAF7F2" />
            <path d="M204 158 Q227 166 252 156 L252 168 Q227 175 204 171 Z" fill="#D5CCC5" opacity="0.74" />
            <ellipse cx={rightEyeCenter.cx - 0.5} cy={rightEyeCenter.cy + 0.5} rx={eyeMetrics.irisRx} ry={eyeMetrics.irisRy} fill={`url(#${uid}-iris)`} stroke={eyeDeepRim} strokeWidth="1.25" />
            <ellipse cx={rightEyeCenter.cx - 0.5} cy={rightEyeCenter.cy + 1.5} rx={eyeMetrics.irisRx * 0.72} ry={eyeMetrics.irisRy * 0.72} fill="none" stroke={eyeBrightBottom} strokeWidth="1.5" strokeDasharray="1.8 2.1" opacity="0.52" />
            <ellipse cx={rightEyeCenter.cx - 0.5} cy={rightEyeCenter.cy + 0.6} rx={eyeMetrics.irisRx * 0.42} ry={eyeMetrics.irisRy * 0.46} fill="#190E09" />
            <path d={`M${rightEyeCenter.cx - 14} ${rightEyeCenter.cy - 12} H${rightEyeCenter.cx + 14} V${rightEyeCenter.cy - 3} Q${rightEyeCenter.cx} ${rightEyeCenter.cy - 1} ${rightEyeCenter.cx - 14} ${rightEyeCenter.cy - 3} Z`} fill={eyeTopDeep} opacity="0.5" />
            <circle cx={rightEyeCenter.cx - 3.6 * eyeScale} cy={rightEyeCenter.cy - 3.1 * eyeScale} r={2.9 * eyeScale} fill="#FFFFFF" />
            <circle cx={rightEyeCenter.cx + 3.4 * eyeScale} cy={rightEyeCenter.cy + 2.8 * eyeScale} r={1.35 * eyeScale} fill="#FFF8D8" opacity="0.96" />
          </g>
          <path d={`M${(rightEyeCenter.cx - 12 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy - 9.4 * eyeScale).toFixed(1)} Q${rightEyeCenter.cx} ${(rightEyeCenter.cy + eyeMetrics.topArch * eyeScale - 4.4).toFixed(1)} ${(rightEyeCenter.cx + 12 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy - 11.2 * eyeScale + eyeMetrics.topLiftOuter * 0.4).toFixed(1)}`} fill="none" stroke={skinShadow} strokeWidth="1.05" strokeLinecap="round" />
          <path d={rightLash} fill={ink} />
          <path d={`M${(rightEyeCenter.cx + 17 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.topLiftOuter * eyeScale - 1).toFixed(1)} L${(rightEyeCenter.cx + 21 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.topLiftOuter * eyeScale - 3.5).toFixed(1)}`} stroke={ink} strokeWidth="1.3" strokeLinecap="round" />
          <path d={`M${(rightEyeCenter.cx - 9 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 0.4).toFixed(1)} Q${rightEyeCenter.cx} ${(rightEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 1.8).toFixed(1)} ${(rightEyeCenter.cx + 12 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 0.5).toFixed(1)}`} fill="none" stroke={lineInk} strokeWidth="1" strokeLinecap="round" opacity="0.72" />
          <path d={`M${(rightEyeCenter.cx + 10 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 0.8).toFixed(1)} L${(rightEyeCenter.cx + 11.8 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 3.2).toFixed(1)} M${(rightEyeCenter.cx + 6 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 1.4).toFixed(1)} L${(rightEyeCenter.cx + 7.4 * eyeScale).toFixed(1)} ${(rightEyeCenter.cy + eyeMetrics.botDrop * eyeScale + 3.6).toFixed(1)}`} stroke={lineInk} strokeWidth="0.95" strokeLinecap="round" />
        </g>

        <path d={buildEyebrowPath('L', browTilt, gender)} fill={hairDeep} stroke={ink} strokeWidth="0.8" />
        <path d={buildEyebrowPath('R', browTilt, gender)} fill={hairDeep} stroke={ink} strokeWidth="0.8" />

        {/* Nose & Lips */}
        <g>
          <path d="M198 184 L203 196 L199 199 L197 195 Z" fill={skinShadow} opacity="0.58" />
          <path d="M202 195.5 Q200 198.5 198 197.5" fill="none" stroke={lineInk} strokeWidth="1.3" strokeLinecap="round" />
          <ellipse cx="198.5" cy="188" rx="1.6" ry="5.5" fill={skinLight} opacity="0.55" />

          <ellipse cx="200" cy="222" rx="7.8" ry="2.9" fill={lipTint} opacity="0.38" />
          <path
            d={`M189 ${(218 + mouthSmileOffset).toFixed(1)} Q196 219.8 200 219.2 Q204 219.8 211 ${(218 + mouthSmileOffset).toFixed(1)}`}
            fill="none"
            stroke={lipLine}
            strokeWidth="1.45"
            strokeLinecap="round"
          />
          <path d="M195 224.2 Q200 226.4 205 224.2" fill="none" stroke={skinDeep} strokeWidth="1" strokeLinecap="round" opacity="0.65" />
          <ellipse cx="200.5" cy="222.2" rx="2.7" ry="0.9" fill={skinLight} opacity="0.86" />
        </g>

        {/* ============================================================
            9. UNDER-EYE ANIME BATTLE SCARS
            ============================================================ */}
        {appearance.scar === 'brow_slash' && (
          <g strokeLinecap="round">
            <path d="M229 183 C230 194, 232 204, 235 215" fill="none" stroke={scarLight} strokeWidth="2.8" opacity="0.72" />
            <path d="M228 183 C229 194, 231 204, 234 215" fill="none" stroke={scarCore} strokeWidth="1.35" />
            <path d="M226 192 L233 191 M228 201 L235 200" stroke={scarCore} strokeWidth="1.1" opacity="0.88" />
          </g>
        )}

        {appearance.scar === 'cheek_cut' && (
          <g strokeLinecap="round">
            <path d="M219 186 C227 193, 234 199, 241 206" fill="none" stroke={scarLight} strokeWidth="2.7" opacity="0.75" />
            <path d="M218 186 C226 193, 233 199, 240 206" fill="none" stroke={scarCore} strokeWidth="1.35" />
            <path d="M224 194 L229 190 M231 200 L236 196" stroke={scarCore} strokeWidth="1.05" opacity="0.84" />
          </g>
        )}

        {appearance.scar === 'bridge_scar' && (
          <g strokeLinecap="round">
            <path d="M161 186 C168 193, 175 198, 181 204 M239 186 C232 193, 225 198, 219 204" fill="none" stroke={scarLight} strokeWidth="2.5" opacity="0.72" />
            <path d="M162 186 C169 193, 176 198, 182 204 M238 186 C231 193, 224 198, 218 204" fill="none" stroke={scarCore} strokeWidth="1.3" />
          </g>
        )}

        {appearance.scar === 'fang_mark' && (
          <g strokeLinecap="round">
            <path d="M158 185 Q169 194 178 206 M165 184 Q175 193 184 203 M172 184 Q180 191 187 198" fill="none" stroke={scarLight} strokeWidth="2.2" opacity="0.7" />
            <path d="M157 185 Q168 194 177 206 M164 184 Q174 193 183 203 M171 184 Q179 191 186 198" fill="none" stroke={scarCore} strokeWidth="1.2" />
          </g>
        )}

        {/* ============================================================
            10. HIGH-VOLUME ANIME FRONT HAIRSTYLES (crown y=54..62 above skull y=88)
            ============================================================ */}
        {appearance.hairStyle === 'shaved' && (
          <g>
            <path
              d="M147 142 C147 92, 174 78, 200 78 C226 78, 253 92, 253 142 C236 116, 214 106, 200 108 C186 106, 164 116, 147 142 Z"
              fill={hairShadow}
              stroke={ink}
              strokeWidth="1.45"
              opacity="0.86"
            />
            <path d="M166 96 Q200 84 234 96" fill="none" stroke={hairLight} strokeWidth="2.4" opacity="0.45" />
          </g>
        )}

        {appearance.hairStyle === 'long_wavy' && (
          <g>
            {/* Full curved anime crown rising cleanly above skull (y=56) */}
            <path
              d="M126 208 C118 134, 138 58, 200 56 C262 58, 282 134, 274 208 C266 172, 256 144, 246 124 C232 102, 214 96, 200 108 C186 96, 168 102, 154 124 C144 144, 134 172, 126 208 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            {/* Parted S-curve curtain bangs skimming past temples & jaw (Onyxfang silhouette) */}
            <path
              d="M198 84 C178 88, 156 110, 146 144 C136 176, 132 214, 148 250 C142 210, 146 172, 160 138 C172 112, 186 100, 198 108 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.45"
            />
            <path
              d="M202 84 C222 88, 244 110, 254 144 C264 176, 268 214, 252 250 C258 210, 254 172, 240 138 C228 112, 214 100, 202 108 Z"
              fill={`url(#${uid}-hair-main)`}
              stroke={ink}
              strokeWidth="1.45"
            />
            {/* Delicate parting strands + sunlit curved sheen */}
            <path d="M198 76 Q190 112 178 140 M202 76 Q210 112 222 140" fill="none" stroke={ink} strokeWidth="1.2" strokeLinecap="round" />
            <path d="M156 76 C144 92, 136 114, 134 138 M244 76 C256 92, 264 114, 266 138" fill="none" stroke={hairLight} strokeWidth="4.2" strokeLinecap="round" opacity="0.62" />
            <path d="M162 78 C150 94, 142 112, 138 134 M238 78 C250 94, 258 112, 262 134" fill="none" stroke={hairGloss} strokeWidth="1.6" strokeLinecap="round" opacity="0.82" />
            <path d="M178 72 C164 94, 154 118, 150 144 M222 72 C236 94, 246 118, 250 144" fill="none" stroke={hairDeep} strokeWidth="1.1" />
            <path d="M128 164 C116 192, 114 218, 124 246 M272 164 C284 192, 286 218, 276 246" fill="none" stroke={ink} strokeWidth="1.1" strokeLinecap="round" />
          </g>
        )}

        {appearance.hairStyle === 'wolf_cut' && (
          <g>
            {/* Voluminous shaggy crown + feathered anime wolf-cut bangs + cheek-hugging tufts */}
            <path
              d="M124 188 C114 146, 126 70, 174 58 L194 64 L208 54 L232 62 C276 74, 286 146, 276 188 L260 158 L248 186 C250 158, 244 138, 232 126 L220 148 C218 128, 210 112, 202 108 L196 142 C192 122, 184 110, 176 108 L166 144 C162 126, 156 122, 150 132 L140 166 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            {/* Cheek-hugging shaggy layers flaring outward */}
            <path d="M136 144 C126 184, 128 224, 150 248 C142 218, 144 186, 148 158 Z" fill={`url(#${uid}-hair-lit)`} stroke={ink} strokeWidth="1.4" />
            <path d="M264 144 C274 184, 272 224, 250 248 C258 218, 256 186, 252 158 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.4" />
            {/* Wispy airy fringe strands + gloss arcs */}
            <path d="M168 72 C164 100, 162 122, 164 140 M200 66 C198 96, 198 118, 196 138 M232 74 C236 100, 238 122, 236 138" fill="none" stroke={hairDeep} strokeWidth="1.15" />
            <path d="M154 84 C178 72, 218 72, 246 84" fill="none" stroke={hairLight} strokeWidth="3.8" strokeLinecap="round" opacity="0.62" />
            <path d="M164 82 C186 73, 212 73, 236 82" fill="none" stroke={hairGloss} strokeWidth="1.5" strokeLinecap="round" opacity="0.82" />
          </g>
        )}

        {appearance.hairStyle === 'hime_straight' && (
          <g>
            {/* Domed sleek crown + iconic Hime blunt/feathered cheek sidelocks + silky wispy bangs */}
            <path
              d="M130 198 C126 122, 144 58, 200 56 C256 58, 274 122, 270 198 L254 156 L246 138 L234 142 L220 112 L212 142 L200 116 L188 142 L180 112 L166 142 L154 138 L146 156 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.65"
              strokeLinejoin="round"
            />
            {/* Signature sharp cheek-length Hime cut locks */}
            <path d="M132 132 C126 168, 126 206, 132 232 L150 226 C146 196, 148 164, 152 138 Z" fill={`url(#${uid}-hair-lit)`} stroke={ink} strokeWidth="1.5" />
            <path d="M268 132 C274 168, 274 206, 268 232 L250 226 C254 196, 252 164, 248 138 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.5" />
            {/* Silky straight horizontal halo highlight band */}
            <path d="M150 96 C178 88, 222 88, 250 96" fill="none" stroke={hairLight} strokeWidth="5.2" strokeLinecap="round" opacity="0.65" />
            <path d="M160 95 C186 89, 214 89, 240 95" fill="none" stroke={hairGloss} strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
            <path d="M174 84 L172 134 M200 82 L200 132 M226 84 L228 134" fill="none" stroke={hairDeep} strokeWidth="1" opacity="0.7" />
          </g>
        )}

        {appearance.hairStyle === 'braid' && (
          <g>
            {/* Layered woven herringbone side braid */}
            <g>
              {[
                { cx: 146, cy: 238, rx: 14.5, ry: 11, rot: -16 },
                { cx: 140, cy: 256, rx: 14, ry: 10.5, rot: -18 },
                { cx: 134, cy: 274, rx: 13, ry: 10, rot: -19 },
                { cx: 128, cy: 292, rx: 12.5, ry: 9.5, rot: -20 },
                { cx: 122, cy: 310, rx: 11.5, ry: 9, rot: -22 },
                { cx: 117, cy: 327, rx: 10.5, ry: 8.5, rot: -24 },
                { cx: 112, cy: 344, rx: 9.5, ry: 8, rot: -25 },
              ].map((seg, i) => (
                <g key={i} transform={`rotate(${seg.rot} ${seg.cx} ${seg.cy})`}>
                  <path
                    d={`M${seg.cx - seg.rx} ${seg.cy} Q${seg.cx} ${seg.cy - seg.ry * 1.1} ${seg.cx + seg.rx} ${seg.cy} Q${seg.cx} ${seg.cy + seg.ry} ${seg.cx - seg.rx} ${seg.cy} Z`}
                    fill={`url(#${uid}-hair-main)`}
                    stroke={ink}
                    strokeWidth="1.4"
                  />
                  <path d={`M${seg.cx - 5} ${seg.cy - 2} L${seg.cx + 6} ${seg.cy + 4}`} stroke={hairDeep} strokeWidth="1.1" />
                  <ellipse cx={seg.cx - 3} cy={seg.cy - 3} rx="4" ry="1.4" fill={hairLight} opacity="0.6" />
                </g>
              ))}
              <rect x="103" y="352" width="14" height="5.5" rx="2" fill="#634029" stroke={ink} strokeWidth="1.2" transform="rotate(-24 110 355)" />
              <path d="M107 357 C98 374, 100 390, 114 400 C112 384, 116 372, 114 358 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.35" />
            </g>

            {/* Natural wavy parted crown rising to y=56 */}
            <path
              d="M128 202 C122 130, 142 58, 200 56 C258 58, 278 130, 272 202 C264 166, 254 136, 236 116 C222 102, 208 98, 200 110 C192 98, 178 102, 164 116 C146 136, 136 166, 128 202 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path d="M142 150 C134 192, 136 226, 154 254 C144 222, 144 188, 148 158 Z" fill={`url(#${uid}-hair-lit)`} stroke={ink} strokeWidth="1.4" />
            <path d="M258 150 C266 192, 262 234, 242 268 C252 232, 254 192, 250 158 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.4" />
            <path d="M236 118 Q254 126 262 152" fill="none" stroke={ink} strokeWidth="1.4" strokeDasharray="3.2 2" />
            <path d="M158 76 C146 92, 138 114, 136 138 M242 76 C254 92, 262 114, 264 138" fill="none" stroke={hairLight} strokeWidth="3.8" strokeLinecap="round" opacity="0.62" />
            <path d="M198 76 Q190 110 178 136 M202 76 Q210 110 222 136" fill="none" stroke={ink} strokeWidth="1.15" />
          </g>
        )}

        {(appearance.hairStyle === 'ponytail' || appearance.hairStyle === 'twin_tails') && (
          <g>
            {/* Voluminous swept anime crown + parted wispy forehead locks */}
            <path
              d="M126 176 C122 118, 144 58, 200 56 C256 58, 278 118, 274 176 L256 142 L244 166 L224 120 L204 152 L196 112 L174 150 L156 124 L142 164 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M138 144 C132 178, 136 208, 150 224 C144 198, 144 172, 148 150 Z" fill={`url(#${uid}-hair-lit)`} stroke={ink} strokeWidth="1.35" />
            <path d="M262 144 C268 178, 264 208, 250 224 C256 198, 256 172, 252 150 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.35" />
            <path d="M168 74 Q178 106 178 136 M232 74 Q222 106 222 136 M200 72 Q202 104 200 132" fill="none" stroke={hairDeep} strokeWidth="1.1" />
            <path d="M156 84 C178 72, 222 72, 244 84" fill="none" stroke={hairLight} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
            <path d="M166 82 C186 73, 214 73, 234 82" fill="none" stroke={hairGloss} strokeWidth="1.5" strokeLinecap="round" opacity="0.82" />
          </g>
        )}

        {appearance.hairStyle === 'short' && (
          <g>
            {/* Tousled feathered multi-lock anime hair (Blaze style) rising to y=48 */}
            <path
              d="M126 164 L114 142 L130 126 L118 106 L142 88 L142 66 L166 64 L180 48 L200 60 L216 46 L230 64 L256 64 L252 88 L276 102 L266 126 L282 142 L270 164 L254 138 L246 164 L232 124 L218 154 L208 110 C202 134, 194 156, 186 168 L190 118 L170 150 L156 124 L144 164 L140 134 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path d="M140 142 C134 168, 136 192, 146 206 C146 184, 146 164, 150 146 Z" fill={hairShadow} stroke={ink} strokeWidth="1.3" />
            <path d="M260 142 C266 168, 264 192, 254 206 C254 184, 254 164, 250 146 Z" fill={hairShadow} stroke={ink} strokeWidth="1.3" />
            <path d="M162 76 C172 98, 178 120, 178 142 M198 68 C202 92, 200 118, 196 144 M234 76 C226 98, 222 120, 220 142" fill="none" stroke={hairDeep} strokeWidth="1.1" />
            <path d="M158 82 C178 68, 206 66, 234 80" fill="none" stroke={hairLight} strokeWidth="3.6" strokeLinecap="round" opacity="0.6" />
            <path d="M168 78 C186 70, 204 69, 222 76" fill="none" stroke={hairGloss} strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
          </g>
        )}

        {appearance.hairStyle === 'locs' && (
          <g>
            <path d="M134 152 C128 96, 154 58, 200 58 C246 58, 272 96, 266 152 C248 118, 224 102, 200 114 C176 102, 152 118, 134 152 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.6" />
            {[
              'M138 98 C124 142, 114 202, 112 258 C118 264, 126 262, 128 254 C130 202, 138 150, 150 112 Z',
              'M152 104 C138 150, 132 200, 132 248 C138 254, 146 252, 146 244 C146 198, 152 154, 162 116 Z',
              'M262 98 C276 142, 286 202, 288 258 C282 264, 274 262, 272 254 C270 202, 262 150, 250 112 Z',
              'M248 104 C262 150, 268 200, 268 248 C262 254, 254 252, 254 244 C254 198, 248 154, 238 116 Z',
            ].map((d, idx) => (
              <path key={idx} d={d} fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.5" />
            ))}
            <rect x="115" y="180" width="13" height="6" rx="2" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="1.1" transform="rotate(8 121 183)" />
            <rect x="272" y="196" width="13" height="6" rx="2" fill={`url(#${uid}-gold)`} stroke={ink} strokeWidth="1.1" transform="rotate(-8 278 199)" />
            <path d="M158 84 C178 74, 222 74, 242 84" fill="none" stroke={hairLight} strokeWidth="3.2" strokeLinecap="round" opacity="0.52" />
          </g>
        )}

        {appearance.hairStyle === 'undercut' && (
          <g>
            <path d="M242 120 C254 134, 256 156, 250 176 L242 172 C246 154, 246 138, 240 126 Z" fill={hairShadow} stroke={ink} strokeWidth="1.25" />
            <path
              d="M124 166 L114 138 L130 108 L154 70 L186 56 L204 46 L220 58 L246 56 L250 74 L276 108 L258 134 L244 112 L224 146 C220 124, 210 108, 200 106 C188 126, 178 152, 172 168 C166 144, 158 128, 148 124 L138 158 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.55"
              strokeLinejoin="round"
            />
            <path d="M174 74 C166 98, 160 120, 158 140 M202 68 C198 94, 192 118, 184 144 M230 72 C228 94, 226 114, 224 132" fill="none" stroke={hairDeep} strokeWidth="1.1" />
            <path d="M158 78 C178 66, 208 62, 234 72" fill="none" stroke={hairLight} strokeWidth="3.6" strokeLinecap="round" opacity="0.6" />
          </g>
        )}

        {appearance.hairStyle === 'messy_bun' && (
          <g>
            {/* Full curved crown leading seamlessly into the top bun */}
            <path
              d="M128 192 C122 126, 144 58, 200 58 C256 58, 278 126, 272 192 C262 156, 244 126, 218 110 L200 128 L182 110 C156 126, 138 156, 128 192 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path d="M138 146 C128 190, 132 232, 150 254 C142 222, 142 186, 146 158 Z" fill={`url(#${uid}-hair-lit)`} stroke={ink} strokeWidth="1.35" />
            <path d="M262 146 C272 190, 268 232, 250 254 C258 222, 258 186, 254 158 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.35" />
            <path d="M158 80 C178 68, 222 68, 242 80" fill="none" stroke={hairLight} strokeWidth="4" strokeLinecap="round" opacity="0.62" />
            <path d="M170 76 Q158 114 154 150 M230 76 Q242 114 246 150" fill="none" stroke={hairDeep} strokeWidth="1.1" />
          </g>
        )}

        {appearance.hairStyle === 'samurai_knot' && (
          <g>
            {/* Swept-back warrior crown with loose framing side locks */}
            <path
              d="M132 182 C126 116, 148 56, 200 56 C252 56, 274 116, 268 182 C256 140, 236 110, 200 106 C164 110, 144 140, 132 182 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path d="M142 130 C134 166, 138 198, 150 220 C146 192, 148 164, 152 142 Z" fill={`url(#${uid}-hair-lit)`} stroke={ink} strokeWidth="1.3" />
            <path d="M258 130 C266 166, 262 198, 250 220 C254 192, 252 164, 248 142 Z" fill={`url(#${uid}-hair-main)`} stroke={ink} strokeWidth="1.3" />
            <path d="M188 106 Q178 132 172 156" fill="none" stroke={ink} strokeWidth="1.25" strokeLinecap="round" />
            <path d="M168 74 L182 104 M200 66 L200 104 M232 74 L218 104" fill="none" stroke={hairDeep} strokeWidth="1.25" />
            <path d="M162 84 C180 74, 220 74, 238 84" fill="none" stroke={hairLight} strokeWidth="3.6" strokeLinecap="round" opacity="0.6" />
          </g>
        )}

        {appearance.hairStyle === 'curtain_part' && (
          <g>
            {/* Handsome layered anime curtain bangs parted off-center */}
            <path
              d="M128 192 C122 122, 144 58, 200 58 C256 58, 278 122, 272 192 C264 156, 250 128, 234 114 L208 106 L192 106 L166 114 C150 128, 136 156, 128 192 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.6"
            />
            <path
              d="M196 86 C176 92, 156 122, 146 162 C142 184, 142 204, 152 222 C150 192, 156 158, 174 128 C184 114, 192 106, 198 106 Z"
              fill={`url(#${uid}-hair-lit)`}
              stroke={ink}
              strokeWidth="1.4"
            />
            <path
              d="M202 86 C222 92, 244 122, 254 162 C258 184, 258 204, 248 222 C250 192, 244 158, 226 128 C216 114, 208 106, 202 106 Z"
              fill={`url(#${uid}-hair-main)`}
              stroke={ink}
              strokeWidth="1.4"
            />
            <path d="M160 80 C180 68, 220 68, 240 80" fill="none" stroke={hairLight} strokeWidth="4" strokeLinecap="round" opacity="0.62" />
            <path d="M170 79 C186 71, 214 71, 230 79" fill="none" stroke={hairGloss} strokeWidth="1.5" strokeLinecap="round" opacity="0.82" />
            <path d="M196 76 Q188 106 176 132 M204 76 Q212 106 224 132" fill="none" stroke={hairDeep} strokeWidth="1.15" />
          </g>
        )}

        {/* Warm Sunlit Dappled Light Spots across hair & upper shoulder */}
        <g filter={`url(#${uid}-dapple-blur)`} opacity="0.22">
          <ellipse cx="144" cy="116" rx="14" ry="8" fill={bg.sun} transform="rotate(-18 144 116)" />
          <ellipse cx="242" cy="126" rx="12" ry="6" fill={bg.sun} transform="rotate(20 242 126)" />
          <ellipse cx="122" cy="338" rx="16" ry="8" fill={bg.sun} transform="rotate(-14 122 338)" />
          <ellipse cx="272" cy="346" rx="14" ry="7" fill={bg.sun} transform="rotate(15 272 346)" />
        </g>
      </svg>
    </div>
  );
}
