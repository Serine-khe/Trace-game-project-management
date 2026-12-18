import { useState } from "react";
import type { PersonProfile } from "@/game/types";

/** Personnel-file portrait: the ID photo `photo` if that file exists, otherwise a
 *  procedural amber line-art portrait. Both sit on the same height chart and placard. */
export function Mugshot({ person, photo }: { person: PersonProfile; photo?: string }) {
  const [photoFailed, setPhotoFailed] = useState(false);
  const showPhoto = Boolean(photo) && !photoFailed;
  const p = person.portrait;
  const fill = `rgba(242,180,90,${0.1 + (1 - p.tone) * 0.5})`;
  const stroke = "#f2b45a";
  return (
    <svg viewBox="0 0 160 190" className="mugshot w-full h-auto" role="img" aria-label={`Portrait of ${person.name}`}>
      {/* height chart */}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <line x1="0" x2="160" y1={20 + i * 20} y2={20 + i * 20} stroke="rgba(242,180,90,0.12)" />
          <text x="4" y={17 + i * 20} fontSize="8" fill="rgba(242,180,90,0.35)" fontFamily="var(--font-plex)">
            {190 - i * 10}
          </text>
        </g>
      ))}
      {showPhoto && (
        <image
          href={photo}
          x="18"
          y="18"
          width="124"
          height="142"
          preserveAspectRatio="xMidYMid slice"
          onError={() => setPhotoFailed(true)}
        />
      )}
      {!showPhoto && (
      <g>
      {/* shoulders */}
      <path d="M22 190 Q26 140 80 134 Q134 140 138 190 Z" fill={fill} stroke={stroke} strokeWidth="1.6" />
      <path d="M66 136 L80 158 L94 136" fill="none" stroke={stroke} strokeWidth="1.4" />
      {/* neck + head */}
      <rect x="68" y="112" width="24" height="26" fill={fill} stroke={stroke} strokeWidth="1.4" />
      <ellipse cx="80" cy="86" rx="28" ry="34" fill={fill} stroke={stroke} strokeWidth="1.6" />
      {/* hair */}
      {p.hair === "short" && <path d="M52 80 Q54 50 80 50 Q106 50 108 80 Q100 62 80 62 Q60 62 52 80 Z" fill={stroke} opacity="0.75" />}
      {p.hair === "slick" && <path d="M52 82 Q50 48 82 50 Q110 52 108 78 Q96 58 70 64 Q58 68 52 82 Z" fill={stroke} opacity="0.85" />}
      {p.hair === "wave" && <path d="M48 96 Q44 50 80 48 Q118 50 112 96 Q108 70 96 64 Q84 72 70 64 Q56 70 48 96 Z" fill={stroke} opacity="0.7" />}
      {p.hair === "bob" && <path d="M48 104 Q42 48 80 48 Q118 48 112 104 L104 104 Q106 70 80 62 Q54 70 56 104 Z" fill={stroke} opacity="0.7" />}
      {p.hair === "bald" && <path d="M53 86 Q52 76 56 72 M107 86 Q108 76 104 72" stroke={stroke} strokeWidth="4" fill="none" opacity="0.7" />}
      {p.hair === "scarf" && <path d="M46 112 Q40 44 80 44 Q120 44 114 112 L106 116 Q110 66 80 62 Q50 66 54 116 Z" fill={stroke} opacity="0.8" />}
      {(p.hat || p.hair === "cap") && (
        <g>
          <path d="M50 70 Q52 46 80 46 Q108 46 110 70 Z" fill={stroke} opacity="0.85" />
          <rect x="44" y="66" width="72" height="6" rx="3" fill={stroke} />
        </g>
      )}
      {/* face */}
      <circle cx="70" cy="86" r="2.2" fill={stroke} />
      <circle cx="90" cy="86" r="2.2" fill={stroke} />
      <path d="M80 90 L77 100 L82 100" fill="none" stroke={stroke} strokeWidth="1.2" />
      {p.mustache ? <path d="M70 106 Q80 100 90 106" fill="none" stroke={stroke} strokeWidth="3" /> : <path d="M72 108 Q80 110 88 108" fill="none" stroke={stroke} strokeWidth="1.3" />}
      {p.glasses && (
        <g fill="none" stroke={stroke} strokeWidth="1.4">
          <circle cx="70" cy="86" r="7" />
          <circle cx="90" cy="86" r="7" />
          <path d="M77 86 H83" />
        </g>
      )}
      </g>
      )}
      {/* placard */}
      <rect x="44" y="160" width="72" height="24" fill="#120b05" stroke={stroke} />
      <text x="80" y="176" fontSize="11" textAnchor="middle" fill={stroke} fontFamily="var(--font-plex)">
        No. {person.id}
      </text>
    </svg>
  );
}
