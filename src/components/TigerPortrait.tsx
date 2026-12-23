import { Sparkles } from 'lucide-react';
import { REALISTIC_TIGER_IMAGES } from '../game/content';
import type { Tiger } from '../types/lioden';

/**
 * Renders the realistic tiger portrait layered with visibly worn chest accessories
 * (head flowers/crown, neck collar/pendant, body scarf/armor, leg wraps, and atmosphere aura)
 * plus unnatural coat tints when unlocked & applied from chests.
 */
export function TigerPortrait({
  tiger,
  className = '',
}: {
  tiger: Tiger;
  className?: string;
}) {
  const art =
    REALISTIC_TIGER_IMAGES[tiger.genetics.baseCoat] ??
    REALISTIC_TIGER_IMAGES['Classic Orange'];
  const headItem = tiger.apparel.head;
  const neckItem = tiger.apparel.neck;
  const bodyItem = tiger.apparel.body;
  const legsItem = tiger.apparel.legs;
  const atmo = tiger.apparel.atmosphere;
  const equipped = Object.values(tiger.apparel).filter(Boolean);

  const headSlug = headItem?.id.split('-2')[0] ?? '';
  const neckSlug = neckItem?.id.split('-2')[0] ?? '';
  const bodySlug = bodyItem?.id.split('-2')[0] ?? '';

  return (
    <div
      className={`relative overflow-hidden rounded-[8px] border border-[#6E8554] bg-[#1A2616] ${className}`}
    >
      <img
        src={art.src}
        alt={`${tiger.name}, a ${tiger.genetics.baseCoat} tiger`}
        className="h-full w-full object-cover object-center transition-all duration-300"
        style={{ filter: art.filter }}
      />

      {/* Subtle translucent coat glaze for unnatural chest applicators */}
      {art.tint && (
        <div
          className="pointer-events-none absolute inset-0 mix-blend-color"
          style={{ backgroundColor: art.tint }}
        />
      )}

      {/* Atmospheric aura overlay (Fireflies, Ember Sparks, Moonlit Mist) */}
      {atmo?.id.startsWith('firefly-mist') && (
        <div className="pointer-events-none absolute inset-0">
          <span className="absolute left-[18%] top-[28%] h-2.5 w-2.5 rounded-full bg-[#FCE074] opacity-90 blur-[1px] animate-pulse" />
          <span className="absolute right-[22%] top-[40%] h-3 w-3 rounded-full bg-[#F5D26A] opacity-85 blur-[1px] animate-pulse" />
          <span className="absolute left-[42%] bottom-[26%] h-2 w-2 rounded-full bg-[#FFF2A8] opacity-90 blur-[1px] animate-pulse" />
          <span className="absolute right-[32%] bottom-[20%] h-2.5 w-2.5 rounded-full bg-[#F5C438] opacity-80 blur-[1px]" />
        </div>
      )}
      {atmo?.id.startsWith('ember-sparks') && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#E86D24]/30 via-transparent to-transparent">
          <span className="absolute left-[20%] bottom-[30%] h-2.5 w-2.5 rounded-full bg-[#FF9D4D] opacity-95 blur-[1px] animate-pulse" />
          <span className="absolute right-[25%] top-[36%] h-2 w-2 rounded-full bg-[#FFB957] opacity-90 blur-[1px] animate-pulse" />
          <span className="absolute left-[56%] bottom-[18%] h-2.5 w-2.5 rounded-full bg-[#EA6B2E] opacity-85 blur-[1px]" />
        </div>
      )}
      {atmo?.id.startsWith('moon-mist') && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#BFD8EE]/40 via-transparent to-[#88B0D4]/18" />
      )}

      {/* Visibly worn accessory SVG overlay */}
      {equipped.length > 0 && (
        <svg
          viewBox="0 0 400 300"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Body layer (scarf, vines, battle cloth, shoulder armor) */}
          {bodyItem && (
            <g>
              {bodySlug.includes('armor') ? (
                <g opacity="0.95">
                  <path
                    d="M150 154 Q212 132 276 156 L262 204 Q205 212 162 192 Z"
                    fill={bodyItem.color}
                    stroke="#0D0E12"
                    strokeWidth="3"
                  />
                  <path
                    d="M170 162 L212 192 L254 162"
                    fill="none"
                    stroke={bodyItem.accentColor ?? '#EA6B2E'}
                    strokeWidth="2.8"
                  />
                </g>
              ) : (
                <g opacity="0.94">
                  <path
                    d="M152 152 Q212 178 272 156 L264 180 Q210 198 158 176 Z"
                    fill={bodyItem.color}
                    stroke="#241910"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M168 170 L152 214 L172 210 L182 176 Z"
                    fill={bodyItem.color}
                    stroke="#241910"
                    strokeWidth="2.2"
                  />
                </g>
              )}
            </g>
          )}

          {/* Legs layer (leg wraps / guards) */}
          {legsItem && (
            <g opacity="0.92">
              <rect
                x="170"
                y="224"
                width="28"
                height="24"
                rx="6"
                fill={legsItem.color}
                stroke="#221910"
                strokeWidth="2"
              />
              <rect
                x="232"
                y="224"
                width="28"
                height="24"
                rx="6"
                fill={legsItem.color}
                stroke="#221910"
                strokeWidth="2"
              />
              <line x1="170" y1="234" x2="198" y2="238" stroke={legsItem.accentColor ?? '#221910'} strokeWidth="2" />
              <line x1="232" y1="234" x2="260" y2="238" stroke={legsItem.accentColor ?? '#221910'} strokeWidth="2" />
            </g>
          )}

          {/* Neck layer (leather paw collar, emerald gem collar, crimson scarf, bone jewelry) */}
          {neckItem && (
            <g opacity="0.96">
              {neckSlug.includes('crimson') ? (
                <>
                  <path
                    d="M150 144 Q198 174 242 146 L236 164 Q196 188 156 162 Z"
                    fill={neckItem.color}
                    stroke="#281410"
                    strokeWidth="2.4"
                  />
                  <path
                    d="M188 172 L176 210 L194 205 L202 174 Z"
                    fill={neckItem.color}
                    stroke="#281410"
                    strokeWidth="2.2"
                  />
                </>
              ) : (
                <>
                  <path
                    d="M150 142 Q196 176 242 144"
                    fill="none"
                    stroke={neckItem.color}
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M150 142 Q196 176 242 144"
                    fill="none"
                    stroke="#25180F"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  {neckSlug.includes('bone') ? (
                    <path
                      d="M182 164 L178 184 L188 166 M196 166 L196 188 L202 166 M210 164 L214 184 L206 165"
                      fill="#F6EFE0"
                      stroke="#25180F"
                      strokeWidth="1.5"
                    />
                  ) : neckSlug.includes('jade') ? (
                    <ellipse
                      cx="196"
                      cy="176"
                      rx="8"
                      ry="11"
                      fill={neckItem.accentColor ?? '#4ADE80'}
                      stroke="#183820"
                      strokeWidth="2"
                    />
                  ) : (
                    <g>
                      <circle
                        cx="196"
                        cy="176"
                        r="10"
                        fill={neckItem.accentColor ?? '#E8C766'}
                        stroke="#3B2912"
                        strokeWidth="1.8"
                      />
                      <circle cx="196" cy="178" r="3" fill="#3B2912" />
                      <circle cx="192" cy="173" r="1.5" fill="#3B2912" />
                      <circle cx="196" cy="171.5" r="1.5" fill="#3B2912" />
                      <circle cx="200" cy="173" r="1.5" fill="#3B2912" />
                    </g>
                  )}
                </>
              )}
            </g>
          )}

          {/* Head layer (flowers behind ear, lavender, feather headdress, bone crown) */}
          {headItem && (
            <g opacity="0.96">
              {headSlug.includes('crown') ? (
                <path
                  d="M170 76 L176 50 L190 66 L198 44 L206 66 L220 50 L226 76 Z"
                  fill={headItem.color}
                  stroke="#3B2810"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              ) : headSlug.includes('silver-ear') || headSlug.includes('feather') ? (
                <g>
                  <path
                    d="M214 78 Q228 48 252 44 Q240 68 220 82 Z"
                    fill={headItem.color}
                    stroke="#2B2118"
                    strokeWidth="2"
                  />
                  <path
                    d="M224 82 Q242 56 260 56 Q246 76 228 86 Z"
                    fill={headItem.accentColor ?? '#7A331C'}
                    stroke="#2B2118"
                    strokeWidth="2"
                  />
                </g>
              ) : (
                // Flowers / lavender wreath tucked neatly by the crown & ear
                <g>
                  <path
                    d="M168 74 Q198 62 228 74"
                    fill="none"
                    stroke={headItem.accentColor ?? '#5B7A4A'}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                  {[
                    [176, 70],
                    [198, 65],
                    [220, 71],
                  ].map(([cx, cy], idx) => (
                    <g key={idx}>
                      {[0, 72, 144, 216, 288].map((ang) => (
                        <ellipse
                          key={ang}
                          cx={cx}
                          cy={cy - 5}
                          rx="4.2"
                          ry="6.8"
                          fill={headItem.color}
                          stroke="#3B2F1D"
                          strokeWidth="1"
                          transform={`rotate(${ang} ${cx} ${cy})`}
                        />
                      ))}
                      <circle cx={cx} cy={cy} r="3.4" fill="#E8A938" />
                    </g>
                  ))}
                </g>
              )}
            </g>
          )}
        </svg>
      )}

      {/* Subtle corner badge for mutation */}
      {tiger.genetics.mutation && (
        <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border border-[#F0D67C]/80 bg-[#1B2817]/82 px-2 py-0.5 text-[10px] font-semibold text-[#F6E299] backdrop-blur-xs">
          <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
          {tiger.genetics.mutation}
        </div>
      )}

      {/* Compact badge showing worn accessories count */}
      {equipped.length > 0 && (
        <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full border border-[#8EA862]/80 bg-[#162013]/82 px-2 py-1 backdrop-blur-xs">
          {equipped.map((item) => (
            <span
              key={item!.id}
              title={`${item!.name} (${item!.slot})`}
              className="h-2.5 w-2.5 rounded-full border border-white/50"
              style={{ backgroundColor: item!.color }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
