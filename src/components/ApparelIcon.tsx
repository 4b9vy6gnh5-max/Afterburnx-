import type { ApparelItem } from '../types/lioden';

/**
 * Hand-crafted illustrated SVG apparel icons for collars, flowers, scarves, wraps, and auras.
 */
export function ApparelIcon({
  item,
  className = 'h-11 w-11',
}: {
  item: Pick<ApparelItem, 'id' | 'slot' | 'color' | 'accentColor' | 'name'>;
  className?: string;
}) {
  const baseId = item.id.split('-2')[0]; // strip timestamp suffix from looted clone IDs
  const accent = item.accentColor ?? '#E8C766';

  if (item.slot === 'neck') {
    const isBone = baseId.includes('bone');
    const isCrimson = baseId.includes('crimson');
    if (isCrimson) {
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M16 20 Q32 10 48 20 L52 34 Q32 42 12 34 Z" fill={item.color} stroke="#2C1B14" strokeWidth="2" />
          <path d="M26 36 L20 56 L30 52 L32 38 Z" fill={item.color} stroke="#2C1B14" strokeWidth="2" />
          <path d="M38 36 L44 55 L35 51 L33 38 Z" fill={item.color} stroke="#2C1B14" strokeWidth="2" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <ellipse cx="32" cy="25" rx="20" ry="11" fill="none" stroke={item.color} strokeWidth="7" />
        <ellipse cx="32" cy="25" rx="20" ry="11" fill="none" stroke="#2B1C12" strokeWidth="1.5" />
        <circle cx="32" cy="36" r="3" fill={accent} stroke="#2B1C12" strokeWidth="1.2" />
        {isBone ? (
          <path d="M24 37 L21 50 L27 40 M32 38 L32 53 L35 39 M40 37 L43 50 L37 40" fill="#F5EEDC" stroke="#2B1C12" strokeWidth="1.4" />
        ) : baseId.includes('jade') ? (
          <ellipse cx="32" cy="46" rx="6" ry="8" fill={accent} stroke="#1B3C22" strokeWidth="1.6" />
        ) : (
          <g fill={accent} stroke="#3B2912" strokeWidth="1.2">
            <circle cx="32" cy="47" r="7" />
            <circle cx="32" cy="48" r="2.4" fill="#3B2912" stroke="none" />
            <circle cx="29" cy="44.5" r="1.2" fill="#3B2912" stroke="none" />
            <circle cx="32" cy="43.5" r="1.2" fill="#3B2912" stroke="none" />
            <circle cx="35" cy="44.5" r="1.2" fill="#3B2912" stroke="none" />
          </g>
        )}
      </svg>
    );
  }

  if (item.slot === 'head') {
    if (baseId.includes('crown')) {
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 44 L18 22 L28 34 L32 16 L36 34 L46 22 L50 44 Z" fill={item.color} stroke="#3B2810" strokeWidth="2" strokeLinejoin="round" />
          <rect x="14" y="42" width="36" height="7" rx="3" fill={accent} stroke="#3B2810" strokeWidth="1.6" />
        </svg>
      );
    }
    if (baseId.includes('silver-ear') || baseId.includes('feather')) {
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M18 46 Q24 18 44 14 Q36 34 22 48 Z" fill={item.color} stroke="#2C251C" strokeWidth="1.6" />
          <path d="M28 48 Q38 24 52 22 Q44 38 30 50 Z" fill={accent} stroke="#2C251C" strokeWidth="1.6" />
          <path d="M14 48 L36 48" stroke="#8C6B32" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    }
    if (baseId.includes('lavender')) {
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 54 L22 20 M32 54 L33 14 M32 54 L44 22" stroke="#4D7039" strokeWidth="2.4" strokeLinecap="round" />
          {[16, 23, 30, 37].map((y) => (
            <g key={y} fill={item.color} stroke="#47336B" strokeWidth="0.9">
              <ellipse cx={22 + (y - 16) * 0.12} cy={y + 4} rx="3.4" ry="2.2" />
              <ellipse cx="33" cy={y} rx="3.6" ry="2.4" />
              <ellipse cx={43 - (y - 16) * 0.1} cy={y + 5} rx="3.4" ry="2.2" />
            </g>
          ))}
        </svg>
      );
    }
    // Flowers (marigold / jasmine)
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M16 44 Q30 32 48 44" fill="none" stroke={accent} strokeWidth="3.5" strokeLinecap="round" />
        {[
          [22, 30],
          [34, 24],
          [44, 34],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            {[0, 72, 144, 216, 288].map((ang) => (
              <ellipse
                key={ang}
                cx={cx}
                cy={cy - 5}
                rx="4.2"
                ry="6.5"
                fill={item.color}
                stroke="#463722"
                strokeWidth="1"
                transform={`rotate(${ang} ${cx} ${cy})`}
              />
            ))}
            <circle cx={cx} cy={cy} r="3.2" fill="#E8A938" />
          </g>
        ))}
      </svg>
    );
  }

  if (item.slot === 'body') {
    if (baseId.includes('armor')) {
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M12 24 Q32 12 52 24 L46 46 Q32 52 18 46 Z" fill={item.color} stroke="#0F1014" strokeWidth="2" />
          <path d="M22 22 L32 44 L42 22" fill="none" stroke={accent} strokeWidth="2.2" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <path d="M18 18 Q32 10 46 18 Q50 28 32 32 Q14 28 18 18 Z" fill={item.color} stroke="#2B2114" strokeWidth="1.8" />
        <path d="M22 28 L18 52 L28 50 L30 30 Z" fill={item.color} stroke="#2B2114" strokeWidth="1.8" />
        <path d="M35 30 L38 50 L46 48 L43 28 Z" fill={item.color} stroke="#2B2114" strokeWidth="1.8" />
        <line x1="20" y1="53" x2="20" y2="57" stroke={accent} strokeWidth="1.8" />
        <line x1="24" y1="52" x2="24" y2="56" stroke={accent} strokeWidth="1.8" />
        <line x1="40" y1="50" x2="40" y2="54" stroke={accent} strokeWidth="1.8" />
      </svg>
    );
  }

  if (item.slot === 'legs') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="14" y="18" width="14" height="30" rx="4" fill={item.color} stroke="#2B2114" strokeWidth="1.8" />
        <rect x="36" y="18" width="14" height="30" rx="4" fill={item.color} stroke="#2B2114" strokeWidth="1.8" />
        <line x1="14" y1="28" x2="28" y2="33" stroke="#2B2114" strokeWidth="1.6" />
        <line x1="14" y1="38" x2="28" y2="42" stroke="#2B2114" strokeWidth="1.6" />
        <line x1="36" y1="28" x2="50" y2="33" stroke="#2B2114" strokeWidth="1.6" />
        <line x1="36" y1="38" x2="50" y2="42" stroke="#2B2114" strokeWidth="1.6" />
      </svg>
    );
  }

  // Atmosphere
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="20" fill={item.color} opacity="0.24" />
      <circle cx="22" cy="24" r="4" fill={item.color} />
      <circle cx="42" cy="22" r="3" fill={item.color} />
      <circle cx="38" cy="40" r="4.5" fill={item.color} />
      <circle cx="24" cy="42" r="2.5" fill={item.color} />
    </svg>
  );
}
