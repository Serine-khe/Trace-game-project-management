// Hand-built SVG artwork for the detective's desk. Everything is vector so the
// scene stays crisp at any scale and needs no external image assets.

import type { CasePhoto } from "@/game/types";

const CRT = "var(--font-crt), monospace";
const TYPE = "var(--font-typewriter), monospace";
const HAND = "var(--font-hand), cursive";
const SERIF = "var(--font-bask), serif";

/* ------------------------------------------------------------------ */
/* Desk surface                                                        */
/* ------------------------------------------------------------------ */

export function DeskSurface() {
  return (
    <svg viewBox="0 0 1600 1000" width={1600} height={1000} style={{ position: "absolute", inset: 0 }} aria-hidden>
      <defs>
        <linearGradient id="deskBase" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#5b3519" />
          <stop offset="0.55" stopColor="#4a2913" />
          <stop offset="1" stopColor="#331b0b" />
        </linearGradient>
        <filter id="woodGrain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0016 0.05" numOctaves="4" seed="11" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.04  0 0 0 0 0.012  2.6 0 0 0 -1.05" />
        </filter>
        <filter id="woodFine" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.42" numOctaves="2" seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.12  0 0 0 0 0.06  0 0 0 0 0.02  1.6 0 0 0 -0.62" />
        </filter>
        <filter id="woodLight" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.0025 0.03" numOctaves="3" seed="27" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.85  0 0 0 0 0.55  0 0 0 0 0.3  1.8 0 0 0 -1.1" />
        </filter>
        <filter id="felt">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.22  0 0 0 0 0.14  0 0 0 0.35 0" />
          <feComposite in2="SourceGraphic" operator="in" />
        </filter>
        <linearGradient id="feltG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a402b" />
          <stop offset="1" stopColor="#262b1b" />
        </linearGradient>
        <linearGradient id="brass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9b46a" />
          <stop offset="0.5" stopColor="#a57d3a" />
          <stop offset="1" stopColor="#6f5223" />
        </linearGradient>
      </defs>

      <rect width="1600" height="1000" fill="url(#deskBase)" />
      <rect width="1600" height="1000" filter="url(#woodLight)" opacity="0.35" />
      <rect width="1600" height="1000" filter="url(#woodGrain)" />
      <rect width="1600" height="1000" filter="url(#woodFine)" opacity="0.55" />

      {/* plank seams */}
      <g>
        <rect x="0" y="318" width="1600" height="3" fill="rgba(10,4,0,0.55)" />
        <rect x="0" y="321" width="1600" height="1" fill="rgba(255,210,150,0.07)" />
        <rect x="0" y="668" width="1600" height="3" fill="rgba(10,4,0,0.55)" />
        <rect x="0" y="671" width="1600" height="1" fill="rgba(255,210,150,0.07)" />
      </g>

      {/* scratches & wear */}
      <g stroke="rgba(255,220,170,0.08)" strokeWidth="1.2" fill="none">
        <path d="M120 120 l160 14" />
        <path d="M1240 860 l120 -22" />
        <path d="M700 380 l90 6" />
        <path d="M980 250 q40 6 70 22" />
        <path d="M300 930 l130 -8" />
      </g>

      {/* coffee rings */}
      <g fill="none" stroke="rgba(52,24,6,0.42)">
        <circle cx="300" cy="905" r="60" strokeWidth="6" strokeDasharray="300 40 60 30" />
        <circle cx="318" cy="880" r="58" strokeWidth="3" strokeDasharray="200 90" opacity="0.6" />
        <circle cx="1490" cy="300" r="52" strokeWidth="4" strokeDasharray="150 60 70 40" opacity="0.5" />
      </g>

      {/* felt blotter with leather corners */}
      <g>
        <rect x="470" y="548" width="660" height="440" rx="4" fill="url(#feltG)" />
        <rect x="470" y="548" width="660" height="440" rx="4" fill="#000" filter="url(#felt)" opacity="0.9" />
        <rect x="470" y="548" width="660" height="440" rx="4" fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth="2" />
        {[
          "M470 548 h90 l-90 90 z",
          "M1130 548 h-90 l90 90 z",
          "M470 988 h90 l-90 -90 z",
          "M1130 988 h-90 l90 -90 z",
        ].map((d, i) => (
          <path key={i} d={d} fill="#4a2414" stroke="#2a1309" strokeWidth="1.5" />
        ))}
      </g>

      {/* pencil on blotter */}
      <g transform="translate(990 905) rotate(-14)">
        <rect x="0" y="0" width="160" height="12" fill="#c99a2e" />
        <rect x="0" y="0" width="160" height="4" fill="#e3b955" />
        <rect x="160" y="0" width="16" height="12" fill="#a8a28f" />
        <rect x="176" y="0" width="14" height="12" rx="3" fill="#c97d72" />
        <path d="M0 0 L-26 6 L0 12 Z" fill="#e8cfa3" />
        <path d="M-17 4 L-26 6 L-17 8 Z" fill="#333" />
      </g>

      {/* paperclips */}
      <g fill="none" stroke="#9aa0a4" strokeWidth="2.4" strokeLinecap="round">
        <path d="M1010 330 h44 a8 8 0 0 1 0 16 h-38 a6 6 0 0 1 0 -12 h30" transform="rotate(18 1030 338)" />
        <path d="M455 820 h40 a7 7 0 0 1 0 14 h-34 a5 5 0 0 1 0 -10 h26" transform="rotate(-30 470 826)" />
      </g>

      {/* desk front edge */}
      <rect x="0" y="986" width="1600" height="14" fill="#1d0f05" />
      <rect x="0" y="984" width="1600" height="2" fill="rgba(255,200,140,0.1)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* CRT monitor                                                         */
/* ------------------------------------------------------------------ */

export function MonitorArt({ subtitle, status, prompt }: { subtitle: string; status: string; prompt: string }) {
  return (
    <svg viewBox="0 0 480 500" aria-hidden>
      <defs>
        <linearGradient id="caseG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d2c6a3" />
          <stop offset="0.6" stopColor="#b7aa86" />
          <stop offset="1" stopColor="#968966" />
        </linearGradient>
        <radialGradient id="screenG" cx="0.5" cy="0.45" r="0.7">
          <stop offset="0" stopColor="#2c1d0b" />
          <stop offset="0.7" stopColor="#140d05" />
          <stop offset="1" stopColor="#070502" />
        </radialGradient>
        <pattern id="scan" width="4" height="3" patternUnits="userSpaceOnUse">
          <rect width="4" height="1.3" fill="rgba(0,0,0,0.35)" />
        </pattern>
        <filter id="phosphor">
          <feGaussianBlur stdDeviation="1.2" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {/* stand */}
      <path d="M160 425 L320 425 L356 488 L124 488 Z" fill="#8d8063" />
      <path d="M124 488 L356 488 L352 496 L128 496 Z" fill="#5f553f" />
      <ellipse cx="240" cy="430" rx="90" ry="8" fill="rgba(0,0,0,0.35)" />
      {/* depth */}
      <rect x="22" y="16" width="440" height="418" rx="34" fill="#6f6550" />
      {/* front shell */}
      <rect x="8" y="6" width="464" height="418" rx="32" fill="url(#caseG)" />
      <rect x="8" y="6" width="464" height="418" rx="32" fill="none" stroke="rgba(255,250,230,0.5)" strokeWidth="2" />
      {/* vents */}
      <g stroke="rgba(60,50,30,0.35)" strokeWidth="3" strokeLinecap="round">
        {Array.from({ length: 9 }, (_, i) => (
          <line key={i} x1={150 + i * 22} y1="22" x2={160 + i * 22} y2="22" />
        ))}
      </g>
      {/* screen recess */}
      <rect x="40" y="38" width="400" height="306" rx="36" fill="#463d2e" />
      <rect x="40" y="38" width="400" height="306" rx="36" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth="3" />
      <rect x="56" y="52" width="368" height="278" rx="44" fill="url(#screenG)" />
      <g filter="url(#phosphor)" fontFamily={CRT} fill="#f2b45a">
        <text x="92" y="112" fontSize="34" letterSpacing="5">TRACE/OS</text>
        <text x="92" y="140" fontSize="19" fill="#a87634">{subtitle}</text>
        <text x="92" y="166" fontSize="19" fill="#a87634">ALGER · 1986</text>
        <text x="92" y="214" fontSize="22">{status}</text>
        <g className="crt-standby-text">
          <text x="92" y="276" fontSize="24">{prompt}</text>
        </g>
        <rect className="blink" x="370" y="258" width="14" height="22" />
      </g>
      <rect x="56" y="52" width="368" height="278" rx="44" fill="url(#scan)" />
      <ellipse cx="170" cy="100" rx="120" ry="40" fill="rgba(255,245,225,0.05)" transform="rotate(-12 170 100)" />
      {/* chin */}
      <rect x="182" y="364" width="116" height="24" rx="2" fill="#7c6136" />
      <rect x="182" y="364" width="116" height="2" fill="rgba(255,235,190,0.5)" />
      <text x="240" y="381" fontFamily={TYPE} fontSize="13" letterSpacing="4" textAnchor="middle" fill="#2a1d0b">TRACE·86</text>
      <circle cx="66" cy="378" r="6" fill="#ffb347" />
      <circle cx="66" cy="378" r="12" fill="rgba(255,170,60,0.25)" />
      <circle cx="380" cy="378" r="13" fill="#3a3326" />
      <circle cx="418" cy="378" r="13" fill="#3a3326" />
      <rect x="378" y="366" width="4" height="9" fill="#9b8f72" />
      <rect x="416" y="366" width="4" height="9" fill="#9b8f72" transform="rotate(40 418 378)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Keyboard + mouse                                                     */
/* ------------------------------------------------------------------ */

export function KeyboardArt() {
  const rows = [13, 13, 12, 11];
  return (
    <svg viewBox="0 0 440 150" aria-hidden>
      <path d="M26 8 L414 8 L436 140 L4 140 Z" fill="#a89b7a" />
      <path d="M26 8 L414 8 L418 16 L22 16 Z" fill="#c3b693" />
      <path d="M4 140 L436 140 L434 148 L6 148 Z" fill="#6f6550" />
      {rows.map((count, r) => {
        const y = 22 + r * 25;
        const inset = 30 - r * 5;
        const width = 440 - inset * 2;
        const kw = width / count - 4;
        return Array.from({ length: count }, (_, k) => (
          <g key={`${r}-${k}`}>
            <rect x={inset + k * (kw + 4)} y={y + 2} width={kw} height="20" rx="3" fill="#5f5542" />
            <rect x={inset + k * (kw + 4)} y={y} width={kw} height="18" rx="3" fill={r === 0 && (k === 0 || k === count - 1) ? "#8e8166" : "#e1d6b8"} />
          </g>
        ));
      })}
      <rect x="120" y="124" width="200" height="12" rx="3" fill="#5f5542" />
      <rect x="120" y="122" width="200" height="11" rx="3" fill="#e1d6b8" />
    </svg>
  );
}

export function MouseArt() {
  return (
    <svg viewBox="0 0 60 100" aria-hidden style={{ overflow: "visible" }}>
      <path d="M30 4 C 40 -30, 10 -50, -40 -60" stroke="#2e271d" strokeWidth="3" fill="none" />
      <rect x="6" y="4" width="48" height="88" rx="22" fill="#cfc3a2" />
      <rect x="6" y="4" width="48" height="88" rx="22" fill="none" stroke="rgba(0,0,0,0.3)" />
      <line x1="30" y1="6" x2="30" y2="40" stroke="rgba(0,0,0,0.3)" strokeWidth="1.5" />
      <path d="M8 40 H52" stroke="rgba(0,0,0,0.25)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Lamp                                                                */
/* ------------------------------------------------------------------ */

export function LampArt({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 320 370" aria-hidden>
      <defs>
        <linearGradient id="shadeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f7a50" />
          <stop offset="0.6" stopColor="#1a5034" />
          <stop offset="1" stopColor="#0c2a1a" />
        </linearGradient>
        <linearGradient id="brassG" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6e5122" />
          <stop offset="0.35" stopColor="#e2bd72" />
          <stop offset="0.6" stopColor="#a57d3a" />
          <stop offset="1" stopColor="#5d441c" />
        </linearGradient>
        <radialGradient id="bulbGlow" cx="0.5" cy="0.2" r="0.8">
          <stop offset="0" stopColor="rgba(255,226,160,0.95)" />
          <stop offset="1" stopColor="rgba(255,190,90,0)" />
        </radialGradient>
      </defs>
      <ellipse cx="160" cy="352" rx="118" ry="16" fill="rgba(0,0,0,0.45)" />
      <ellipse cx="160" cy="340" rx="108" ry="22" fill="url(#brassG)" />
      <ellipse cx="160" cy="334" rx="96" ry="16" fill="#c49c55" />
      <rect x="150" y="150" width="20" height="186" fill="url(#brassG)" />
      <rect x="140" y="140" width="40" height="18" rx="4" fill="url(#brassG)" />
      {on && <ellipse cx="160" cy="150" rx="120" ry="40" fill="url(#bulbGlow)" />}
      <path d="M24 136 Q160 30 296 136 Z" fill="url(#shadeG)" />
      <path d="M24 136 Q160 30 296 136" fill="none" stroke="#e2bd72" strokeWidth="5" />
      <path d="M60 104 Q140 58 210 68" fill="none" stroke="rgba(220,255,230,0.35)" strokeWidth="6" strokeLinecap="round" />
      <rect x="20" y="134" width="280" height="8" rx="3" fill="url(#brassG)" />
      {/* pull chain */}
      <line x1="236" y1="142" x2="236" y2="214" stroke="#c9a35d" strokeWidth="2" strokeDasharray="3 2" />
      <circle cx="236" cy="218" r="5" fill="#d9b46a" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Case folder                                                          */
/* ------------------------------------------------------------------ */

export function FolderArt({ number, title, stamp, label }: { number: string; title: string; stamp: string; label: string }) {
  return (
    <svg viewBox="0 0 380 280" aria-hidden>
      <defs>
        <linearGradient id="manila" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dcb978" />
          <stop offset="1" stopColor="#b78d4c" />
        </linearGradient>
      </defs>
      <rect x="18" y="14" width="350" height="252" rx="4" fill="#f0e7cf" transform="rotate(2 190 140)" />
      <rect x="12" y="20" width="350" height="252" rx="4" fill="#e9dfc4" transform="rotate(-1.5 190 140)" />
      <path d="M0 26 H120 L136 6 H230 L242 26 H380 V280 H0 Z" fill="url(#manila)" />
      <path d="M0 26 H120 L136 6 H230 L242 26" fill="none" stroke="rgba(90,60,20,0.35)" strokeWidth="2" />
      <text x="183" y="21" fontFamily={TYPE} fontSize="12" textAnchor="middle" fill="#4d3517">{number}</text>
      <rect x="40" y="70" width="230" height="78" fill="#efe6cd" stroke="rgba(80,55,20,0.4)" />
      <text x="54" y="96" fontFamily={TYPE} fontSize="14" fill="#2b2219" letterSpacing="1">{label.toUpperCase()}</text>
      <text x="54" y="120" fontFamily={TYPE} fontSize={title.length > 20 ? 14 : 17} fill="#2b2219">{title.toUpperCase()}</text>
      <text x="54" y="138" fontFamily={TYPE} fontSize="11" fill="#5a4a38">ALGER · 1986</text>
      <g transform="rotate(-12 280 210)" opacity="0.8">
        <rect x="196" y="186" width="168" height="40" fill="none" stroke="#9b2a20" strokeWidth="3" />
        <rect x="201" y="191" width="158" height="30" fill="none" stroke="#9b2a20" strokeWidth="1.2" />
        <text x="280" y="214" fontFamily={TYPE} fontSize="19" textAnchor="middle" fill="#9b2a20" letterSpacing="3">{stamp.toUpperCase()}</text>
      </g>
      <circle cx="80" cy="230" r="34" fill="none" stroke="rgba(90,50,15,0.28)" strokeWidth="5" strokeDasharray="120 30 40 20" />
      <path d="M300 2 v52 a9 9 0 0 0 18 0 v-46 a6 6 0 0 0 -12 0 v40" fill="none" stroke="#a3a8ab" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Loose documents                                                      */
/* ------------------------------------------------------------------ */

function typedLines(x: number, y: number, n: number, w: number, gap = 14, seed = 1) {
  return Array.from({ length: n }, (_, i) => {
    const len = w * (0.62 + (((i + 3) * 37 * seed) % 38) / 100);
    return <rect key={i} x={x} y={y + i * gap} width={i === n - 1 ? len * 0.55 : len} height="4.5" fill="rgba(43,34,25,0.55)" />;
  });
}

export function MemoArt() {
  return (
    <svg viewBox="0 0 290 370" aria-hidden>
      <rect width="290" height="370" fill="#ece3c9" />
      <rect width="290" height="370" fill="none" stroke="rgba(100,80,50,0.25)" />
      <text x="145" y="38" fontFamily={TYPE} fontSize="12" textAnchor="middle" fill="#2b2219" letterSpacing="2">WHITMORE &amp; CRANE SHIPPING CO.</text>
      <text x="145" y="64" fontFamily={TYPE} fontSize="20" textAnchor="middle" fill="#2b2219" letterSpacing="4">MEMORANDUM</text>
      <line x1="26" y1="76" x2="264" y2="76" stroke="#2b2219" strokeWidth="2" />
      <text x="26" y="98" fontFamily={TYPE} fontSize="10.5" fill="#2b2219">TO: Mr. C. Whitmore</text>
      <text x="26" y="114" fontFamily={TYPE} fontSize="10.5" fill="#2b2219">FROM: E. Marlowe</text>
      <text x="26" y="130" fontFamily={TYPE} fontSize="10.5" fill="#2b2219">RE: Ocean Crest Supply</text>
      {typedLines(26, 152, 9, 238, 14, 2)}
      {typedLines(26, 290, 4, 238, 14, 5)}
      <text x="200" y="352" fontFamily={HAND} fontSize="22" fill="#24324f">E. M.</text>
      <path d="M200 160 q30 -6 50 4" stroke="#9b2a20" strokeWidth="2" fill="none" opacity="0.7" />
    </svg>
  );
}

export function ReportArt() {
  return (
    <svg viewBox="0 0 300 380" aria-hidden>
      <rect width="300" height="380" fill="#e5dcc0" />
      <rect x="16" y="16" width="268" height="348" fill="none" stroke="rgba(43,34,25,0.6)" strokeWidth="1.5" />
      <text x="150" y="42" fontFamily={SERIF} fontSize="12" fontWeight="700" textAnchor="middle" fill="#2b2219" letterSpacing="1">BAYPORT POLICE DEPARTMENT</text>
      <text x="150" y="58" fontFamily={TYPE} fontSize="10" textAnchor="middle" fill="#2b2219" letterSpacing="2">PATROL DIVISION · INCIDENT REPORT</text>
      <line x1="16" y1="68" x2="284" y2="68" stroke="rgba(43,34,25,0.6)" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <line x1="16" y1={92 + i * 24} x2="284" y2={92 + i * 24} stroke="rgba(43,34,25,0.35)" />
          <rect x="24" y={78 + i * 24} width="40" height="4" fill="rgba(43,34,25,0.6)" />
          <rect x="90" y={78 + i * 24} width={120 + i * 30} height="4.5" fill="rgba(30,30,60,0.55)" />
        </g>
      ))}
      <text x="24" y="168" fontFamily={TYPE} fontSize="10" fill="#2b2219" letterSpacing="1">NARRATIVE:</text>
      {typedLines(24, 182, 10, 250, 14, 3)}
      {typedLines(24, 330, 2, 250, 14, 7)}
      <text x="200" y="358" fontFamily={HAND} fontSize="18" fill="#24324f">S. Kowalski</text>
    </svg>
  );
}

export function ReceiptArt({ header }: { header: string }) {
  return (
    <svg viewBox="0 0 270 330" aria-hidden>
      <path d="M0 0 H270 V316 l-15 14 l-15 -14 l-15 14 l-15 -14 l-15 14 l-15 -14 l-15 14 l-15 -14 l-15 14 l-15 -14 l-15 14 l-15 -14 l-15 14 l-15 -14 l-15 14 l-15 -14 l-15 14 l-15 -14 Z" fill="#f1ead6" />
      <text x="135" y="44" fontFamily={TYPE} fontSize={header.length > 18 ? 12 : 15} textAnchor="middle" fill="#2b2219" letterSpacing="1">{header}</text>
      <line x1="24" y1="60" x2="246" y2="60" stroke="#2b2219" strokeDasharray="4 3" />
      {typedLines(28, 84, 3, 210, 18, 4)}
      <text x="28" y="170" fontFamily={TYPE} fontSize="15" fill="#2b2219">18:55</text>
      <text x="242" y="170" fontFamily={TYPE} fontSize="15" textAnchor="end" fill="#2b2219">350 DA</text>
      <line x1="24" y1="186" x2="246" y2="186" stroke="#2b2219" strokeDasharray="4 3" />
      {typedLines(28, 210, 2, 200, 18, 6)}
      <path d="M150 262 q30 -16 70 -4" stroke="#24324f" strokeWidth="2" fill="none" />
    </svg>
  );
}

/** Ammi Slimane's bronze fennec statue. It sits on every clue paper he sends. */
export function FennecArt() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden>
      <defs>
        <linearGradient id="bronze" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#d6a65a" />
          <stop offset="0.5" stopColor="#8a5a22" />
          <stop offset="1" stopColor="#4a2e10" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="110" rx="42" ry="8" fill="rgba(0,0,0,0.45)" />
      <rect x="22" y="96" width="76" height="14" rx="3" fill="#3a2410" />
      <path d="M30 96 Q28 70 46 62 L40 22 L58 50 L70 50 L86 20 L82 62 Q98 72 92 96 Z" fill="url(#bronze)" />
      <path d="M44 30 L52 52 M80 28 L72 52" stroke="#3a2410" strokeWidth="3" />
      <circle cx="54" cy="66" r="3" fill="#1d1206" />
      <circle cx="70" cy="66" r="3" fill="#1d1206" />
      <path d="M58 76 L62 80 L66 76" fill="#1d1206" />
      <path d="M92 92 Q112 84 104 64" stroke="url(#bronze)" strokeWidth="9" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function MessageSlipArt() {
  return (
    <svg viewBox="0 0 210 150" aria-hidden>
      <rect width="210" height="150" fill="#f0cfc6" />
      <rect x="0" y="0" width="210" height="28" fill="#c9554a" />
      <text x="105" y="19" fontFamily={TYPE} fontSize="12.5" textAnchor="middle" fill="#fbe9e3" letterSpacing="2">WHILE YOU WERE OUT</text>
      <text x="14" y="50" fontFamily={TYPE} fontSize="9" fill="#5a2a22">FROM</text>
      <text x="50" y="52" fontFamily={HAND} fontSize="17" fill="#24324f">Sgt. Brennan</text>
      <line x1="48" y1="56" x2="196" y2="56" stroke="rgba(90,40,30,0.35)" />
      <text x="14" y="80" fontFamily={HAND} fontSize="15.5" fill="#24324f">Register &amp; statements are</text>
      <text x="14" y="100" fontFamily={HAND} fontSize="15.5" fill="#24324f">in the machine now. Use the</text>
      <text x="14" y="120" fontFamily={HAND} fontSize="15.5" fill="#24324f">SQL terminal. Call me if stuck.</text>
      <text x="160" y="142" fontFamily={HAND} fontSize="14" fill="#24324f">W.B.</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Photographs                                                          */
/* ------------------------------------------------------------------ */

export function PhotoScene({ scene }: { scene: CasePhoto["scene"] }) {
  if (scene === "shelf") {
    return (
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ width: "100%", height: "100%", display: "block" }}>
        <defs>
          <radialGradient id="psShelf" cx="0.5" cy="0.25" r="0.85">
            <stop offset="0" stopColor="#9aa3a3" />
            <stop offset="1" stopColor="#1c2020" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#psShelf)" />
        <rect y="250" width="400" height="50" fill="#262a2a" />
        {[70, 150, 230].map((y) => (
          <g key={y}>
            <rect x="40" y={y} width="320" height="10" fill="#5e6666" />
            <rect x="40" y={y + 10} width="320" height="4" fill="#2c3131" />
          </g>
        ))}
        <rect x="70" y="40" width="60" height="30" fill="#8e8a7c" />
        <rect x="260" y="118" width="70" height="32" fill="#7c786a" />
        <rect x="80" y="200" width="90" height="30" fill="#6d695c" />
        {/* the empty place where the tray was */}
        <rect x="170" y="128" width="110" height="22" fill="none" stroke="#e8e2c8" strokeWidth="2" strokeDasharray="6 5" />
        <rect x="40" y="0" width="6" height="250" fill="#3b4141" />
        <rect x="354" y="0" width="6" height="250" fill="#3b4141" />
        <rect width="400" height="300" fill="rgba(200,230,255,0.06)" />
      </svg>
    );
  }
  if (scene === "cabinet") {
    return (
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ width: "100%", height: "100%", display: "block" }}>
        <defs>
          <radialGradient id="ps1" cx="0.45" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#8a8a84" />
            <stop offset="1" stopColor="#1e1e1c" />
          </radialGradient>
          <linearGradient id="ps1c" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#4a4a46" />
            <stop offset="0.5" stopColor="#77776f" />
            <stop offset="1" stopColor="#3a3a37" />
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#ps1)" />
        <rect y="235" width="400" height="65" fill="#2a2a27" />
        <rect x="40" y="40" width="70" height="200" fill="#3c3c38" />
        <rect x="290" y="40" width="80" height="200" fill="#353532" />
        <rect x="140" y="30" width="120" height="210" fill="url(#ps1c)" />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect x="148" y={40 + i * 50} width="104" height="42" fill="none" stroke="#2c2c29" strokeWidth="2" />
            <rect x="186" y={52 + i * 50} width="28" height="8" fill="#a8a89e" />
          </g>
        ))}
        <text x="200" y="70" fontFamily={TYPE} fontSize="9" textAnchor="middle" fill="#d8d8d0">4</text>
        <path d="M134 190 L266 190 L290 262 L110 262 Z" fill="#5c5c56" />
        <path d="M110 262 L290 262 L290 276 L110 276 Z" fill="#2f2f2c" />
        <path d="M140 196 L260 196 L276 254 L124 254 Z" fill="#1a1a18" />
        <rect x="190" y="264" width="24" height="7" fill="#a8a89e" />
        <rect x="0" y="0" width="400" height="300" fill="rgba(255,255,255,0.04)" />
      </svg>
    );
  }
  if (scene === "door") {
    return (
      <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ width: "100%", height: "100%", display: "block" }}>
        <defs>
          <pattern id="brick" width="40" height="20" patternUnits="userSpaceOnUse">
            <rect width="40" height="20" fill="#3a3936" />
            <path d="M0 0 H40 M0 10 H40 M20 0 V10 M0 10 V20 M40 10 V20" stroke="#1e1d1b" strokeWidth="1.5" />
          </pattern>
          <radialGradient id="cone" cx="0.5" cy="0" r="1">
            <stop offset="0" stopColor="rgba(255,255,240,0.55)" />
            <stop offset="1" stopColor="rgba(255,255,240,0)" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="url(#brick)" />
        <rect y="250" width="400" height="50" fill="#1b1b19" />
        <rect x="150" y="80" width="100" height="172" fill="#55554f" />
        <rect x="156" y="86" width="88" height="160" fill="none" stroke="#3a3a36" strokeWidth="2" />
        <circle cx="232" cy="170" r="5" fill="#b0b0a6" />
        <rect x="268" y="140" width="26" height="36" fill="#6c6c66" />
        <rect x="273" y="146" width="16" height="10" fill="#1e1e1c" />
        <path d="M120 10 L280 10 L360 260 L40 260 Z" fill="url(#cone)" />
        <rect x="186" y="4" width="28" height="10" fill="#8e8e86" />
        <path d="M0 270 Q120 262 400 280" stroke="rgba(255,255,255,0.08)" strokeWidth="3" fill="none" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ width: "100%", height: "100%", display: "block" }}>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f0f10" />
          <stop offset="1" stopColor="#3b3b3a" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#sky)" />
      <rect x="90" y="40" width="220" height="230" fill="#242423" />
      <rect x="90" y="40" width="220" height="10" fill="#3a3a38" />
      {Array.from({ length: 5 }, (_, r) =>
        Array.from({ length: 6 }, (_, c) => {
          const lit = (r === 1 && c === 5) || (r === 3 && c === 1) || (r === 4 && c === 3);
          return (
            <rect
              key={`${r}-${c}`}
              x={104 + c * 34}
              y={62 + r * 40}
              width="22"
              height="26"
              fill={lit ? (r === 1 ? "#f2f0e2" : "#9c9a90") : "#151515"}
            />
          );
        }),
      )}
      <rect x="180" y="236" width="40" height="34" fill="#c9c7ba" opacity="0.7" />
      <text x="200" y="232" fontFamily={SERIF} fontSize="8" textAnchor="middle" fill="#a8a69a">HARBOR BLDG.</text>
      <rect y="270" width="400" height="30" fill="#141413" />
      <rect x="30" y="150" width="6" height="120" fill="#2a2a29" />
      <circle cx="33" cy="148" r="9" fill="#e8e6d8" opacity="0.85" />
    </svg>
  );
}

export function PhotoArt({ scene }: { scene: CasePhoto["scene"] }) {
  return (
    <svg viewBox="0 0 220 196" aria-hidden>
      <rect width="220" height="196" fill="#ebe5d6" />
      <foreignObject x="10" y="10" width="200" height="150">
        <div style={{ width: "100%", height: "100%", filter: "sepia(0.3) contrast(1.05)" }}>
          <PhotoScene scene={scene} />
        </div>
      </foreignObject>
      <rect x="10" y="10" width="200" height="150" fill="none" stroke="rgba(0,0,0,0.25)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Notebook, mug, telephone, magnifier                                 */
/* ------------------------------------------------------------------ */

export function NotebookArt() {
  return (
    <svg viewBox="0 0 250 310" aria-hidden>
      <defs>
        <linearGradient id="leather" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6b3d22" />
          <stop offset="1" stopColor="#3a1f10" />
        </linearGradient>
      </defs>
      <rect x="8" y="6" width="236" height="300" rx="10" fill="#e9e1cb" />
      <rect x="0" y="0" width="236" height="300" rx="10" fill="url(#leather)" />
      <rect x="10" y="10" width="216" height="280" rx="6" fill="none" stroke="rgba(230,190,140,0.35)" strokeWidth="1.5" strokeDasharray="5 4" />
      <text x="110" y="120" fontFamily={SERIF} fontSize="20" textAnchor="middle" fill="rgba(20,8,2,0.5)" letterSpacing="5">NOTES</text>
      <text x="110" y="119" fontFamily={SERIF} fontSize="20" textAnchor="middle" fill="rgba(230,190,140,0.18)" letterSpacing="5">NOTES</text>
      <rect x="196" y="0" width="14" height="300" fill="#1f120a" />
      <g transform="translate(30 250) rotate(-28)">
        <rect x="0" y="0" width="190" height="11" fill="#c99a2e" />
        <rect x="0" y="0" width="190" height="4" fill="#e3b955" />
        <rect x="190" y="0" width="14" height="11" fill="#a8a28f" />
        <rect x="204" y="0" width="12" height="11" rx="3" fill="#c97d72" />
        <path d="M0 0 L-24 5.5 L0 11 Z" fill="#e8cfa3" />
        <path d="M-15 3.6 L-24 5.5 L-15 7.4 Z" fill="#333" />
      </g>
    </svg>
  );
}

export function MugArt() {
  return (
    <svg viewBox="0 0 180 170" aria-hidden>
      <defs>
        <radialGradient id="mugRim" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#f2ede2" />
          <stop offset="1" stopColor="#b9b0a0" />
        </radialGradient>
        <radialGradient id="coffee" cx="0.4" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#4a250c" />
          <stop offset="1" stopColor="#1b0b03" />
        </radialGradient>
      </defs>
      <rect x="128" y="62" width="48" height="36" rx="18" fill="none" stroke="#cfc6b5" strokeWidth="11" />
      <circle cx="80" cy="82" r="70" fill="url(#mugRim)" />
      <circle cx="80" cy="82" r="60" fill="#d4ccbc" />
      <circle cx="80" cy="84" r="54" fill="url(#coffee)" />
      <path d="M48 66 q20 -22 52 -14" stroke="rgba(255,230,200,0.25)" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M40 110 q30 22 70 6" stroke="rgba(120,70,30,0.35)" strokeWidth="3" fill="none" />
      <text x="80" y="30" fontFamily={TYPE} fontSize="9" textAnchor="middle" fill="rgba(60,40,30,0.5)">TRACE</text>
    </svg>
  );
}

export function PhoneArt() {
  return (
    <svg viewBox="0 0 220 200" aria-hidden>
      <defs>
        <radialGradient id="bake" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#3b3632" />
          <stop offset="1" stopColor="#0d0b0a" />
        </radialGradient>
      </defs>
      <path d="M30 60 Q34 40 60 38 H160 Q186 40 190 60 L206 176 Q206 192 188 192 H32 Q14 192 14 176 Z" fill="url(#bake)" />
      <path d="M40 50 H180" stroke="rgba(255,255,255,0.08)" strokeWidth="3" />
      {/* handset */}
      <g>
        <rect x="8" y="14" width="56" height="40" rx="16" fill="#151210" />
        <rect x="156" y="14" width="56" height="40" rx="16" fill="#151210" />
        <rect x="44" y="20" width="132" height="22" rx="10" fill="#1d1916" />
        <path d="M52 24 H170" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
      </g>
      {/* dial */}
      <circle cx="110" cy="128" r="50" fill="#1a1715" stroke="#5a544c" strokeWidth="2" />
      {Array.from({ length: 10 }, (_, i) => {
        const a = ((-60 + i * 28) * Math.PI) / 180;
        return <circle key={i} cx={110 + Math.cos(a) * 36} cy={128 + Math.sin(a) * 36} r="7.5" fill="#0a0908" stroke="#4a453f" />;
      })}
      <circle cx="110" cy="128" r="18" fill="#ece3cf" />
      <text x="110" y="126" fontFamily={TYPE} fontSize="6" textAnchor="middle" fill="#2b2219">ALGER</text>
      <text x="110" y="135" fontFamily={TYPE} fontSize="6" textAnchor="middle" fill="#2b2219">1986</text>
      <path d="M200 120 c 18 -6 4 -18 20 -24 c 14 -6 2 -18 18 -22" stroke="#111" strokeWidth="4" fill="none" />
    </svg>
  );
}

export function MagnifierArt() {
  return (
    <svg viewBox="0 0 160 160" aria-hidden>
      <rect x="92" y="94" width="18" height="70" rx="6" fill="#3a1f10" transform="rotate(-45 101 129)" />
      <circle cx="62" cy="62" r="48" fill="rgba(200,220,230,0.12)" stroke="#a57d3a" strokeWidth="9" />
      <path d="M36 44 q14 -18 36 -16" stroke="rgba(255,255,255,0.35)" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function NameplateArt() {
  return (
    <svg viewBox="0 0 280 60" aria-hidden>
      <path d="M10 56 L24 8 H256 L270 56 Z" fill="#2a170b" />
      <rect x="28" y="12" width="224" height="34" rx="2" fill="url(#brass)" />
      <rect x="28" y="12" width="224" height="34" rx="2" fill="none" stroke="rgba(60,40,10,0.6)" />
      <text x="140" y="35" fontFamily={SERIF} fontSize="13" textAnchor="middle" fill="#2a1b0a" letterSpacing="4">DETECTIVE BUREAU</text>
    </svg>
  );
}
