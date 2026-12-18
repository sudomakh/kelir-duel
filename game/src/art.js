// KELIR DUEL — hand-authored SVG shadow-puppet art.
// Gold silhouettes against the glowing kelir screen: wayang profiles
// with tall headdresses, long arms and carved detail lines.

const GOLD = "#f5c542";
const GOLD_HI = "#ffe9a8";
const INK = "#241245";

// One puppet profile facing left, viewBox 0 0 220 300.
// kind changes the headdress, bulk, wings, coils and props.
export function puppetSVG(kind, hue = GOLD, cls = "") {
  const bulk = kind === "giant" || kind === "brute" || kind === "ogre" ? 1.18 : 1;
  // Tall carved headdress (supit urang / flame crown) per puppet kind.
  const crown = {
    king: `<path d="M92 84 Q84 30 108 6 Q112 34 124 22 Q126 44 140 30 Q146 58 138 84 Q114 70 92 84 Z"/>
           <circle cx="114" cy="42" r="8"/><circle cx="100" cy="60" r="5"/><circle cx="130" cy="58" r="5"/>`,
    kala: `<path d="M88 86 Q72 26 104 4 Q106 30 120 16 Q128 40 144 24 Q154 56 140 86 Q114 70 88 86 Z"/>
           <path d="M92 60 L64 30 L96 44 Z"/><path d="M138 58 L168 28 L134 42 Z"/>
           <circle cx="114" cy="38" r="9"/>`,
    giant: `<path d="M90 84 Q92 38 116 24 Q140 38 140 84 Q115 70 90 84 Z"/>
            <path d="M96 62 L72 34 L102 48 Z"/><path d="M134 60 L158 34 L128 48 Z"/>`,
    ogre: `<path d="M92 84 Q96 44 116 34 Q136 44 138 84 Q115 72 92 84 Z"/>
           <path d="M98 64 L78 38 L104 52 Z"/><path d="M132 62 L152 38 L126 52 Z"/>`,
    witch: `<path d="M88 88 Q78 20 122 6 Q108 34 118 50 Q138 30 154 40 Q130 58 128 84 Q108 72 88 88 Z"/>
            <circle cx="104" cy="34" r="5"/><circle cx="128" cy="22" r="4"/>`,
    imp: `<path d="M94 84 Q98 48 116 40 Q134 48 136 84 Q115 72 94 84 Z"/>
          <path d="M100 66 L84 42 L106 54 Z"/><path d="M130 64 L148 42 L124 54 Z"/>`,
    brute: `<path d="M86 88 Q84 30 128 22 Q112 44 122 60 Q104 52 96 72 Q88 82 86 88 Z"/>
            <path d="M92 62 L64 44 L96 50 Z"/>`,
    naga: `<path d="M90 84 Q88 32 114 14 Q140 32 140 84 Q115 70 90 84 Z"/>
           <path d="M100 52 L88 16 L110 40 Z"/><path d="M126 48 L132 12 L140 48 Z"/>`,
    hero: `<path d="M94 84 Q88 36 110 12 Q114 38 126 26 Q130 50 140 40 Q144 64 136 84 Q114 72 94 84 Z"/>
           <circle cx="114" cy="46" r="6"/>`,
  }[kind] || "";
  const wings = kind === "kala" || kind === "king"
    ? `<path d="M136 120 Q192 84 208 128 Q180 140 198 172 Q162 176 138 152 Z" opacity=".9"/>
       <path d="M146 128 Q182 108 196 132 M148 148 Q178 140 190 158" fill="none" stroke="${INK}" stroke-width="3"/>`
    : "";
  const coils = kind === "naga"
    ? `<path d="M36 272 Q68 240 112 264 Q156 288 198 256 L202 284 Q152 308 104 286 Q56 306 32 288 Z"/>
       <path d="M56 274 Q84 256 112 274 Q142 290 178 268" fill="none" stroke="${INK}" stroke-width="3"/>`
    : "";
  const skirt = kind === "naga" ? "" :
    `<path d="M98 196 L140 196 L160 294 L76 294 Z"/>
     <path d="M92 294 L106 212 L116 294 M116 294 L128 212 L144 294" fill="none" stroke="${INK}" stroke-width="3"/>
     <path d="M98 196 L118 252 L140 196 L132 196 L118 232 L106 196 Z" fill="${INK}" opacity=".5" stroke="none"/>`;
  const fangs = ["ogre", "giant", "kala", "brute"].includes(kind)
    ? `<path d="M72 122 L80 122 L76 138 Z" fill="${GOLD_HI}"/><path d="M88 128 L94 128 L91 140 Z" fill="${GOLD_HI}"/>` : "";
  return `<svg class="puppet ${cls}" viewBox="0 0 220 300" aria-hidden="true">
    <defs><linearGradient id="g-${kind}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${GOLD_HI}"/><stop offset=".55" stop-color="${hue}"/>
      <stop offset="1" stop-color="#b97e14"/></linearGradient></defs>
    <g fill="url(#g-${kind})" stroke="#5e3c05" stroke-width="2.5" stroke-linejoin="round"
       transform="translate(110 150) scale(${bulk} 1) translate(-110 -150)">
      ${wings}
      ${crown}
      <!-- profile face: brow, long pointed nose, lips, pointed chin -->
      <path d="M96 78 Q84 84 84 96 L62 116 Q58 121 64 123 L80 124 Q76 132 82 136
               Q76 144 86 150 Q98 158 112 152 L128 144 L132 92 Q116 74 96 78 Z"/>
      ${fangs}
      <circle cx="96" cy="104" r="5" fill="${INK}" stroke="none"/>
      <path d="M84 94 Q94 88 104 94" fill="none" stroke="${INK}" stroke-width="3"/>
      <circle cx="122" cy="112" r="7" fill="none" stroke="${INK}" stroke-width="3"/>
      <!-- torso with sash -->
      <path d="M102 150 L138 146 L144 200 L98 200 Z"/>
      <path d="M102 162 L142 186 L140 200 L100 176 Z" fill="${INK}" opacity=".45" stroke="none"/>
      <circle cx="122" cy="166" r="6" fill="${INK}" stroke="none"/>
      <!-- long thin arms, elbows bent, fingers spread -->
      <path d="M104 156 Q74 176 62 214 L54 252 Q52 262 62 260 L72 222 Q82 190 108 172 Z"/>
      <path d="M136 154 Q164 176 174 214 L182 250 Q184 260 174 258 L162 220 Q152 188 130 170 Z"/>
      <path d="M56 256 l-10 20 M64 258 l-4 22 M70 252 l2 20" stroke="${hue}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M180 254 l12 18 M172 258 l6 22 M164 252 l0 20" stroke="${hue}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${skirt}${coils}
      <path d="M96 196 L146 196 L144 210 L98 210 Z" fill="${INK}" stroke="none" opacity=".55"/>
    </g></svg>`;
}

// The kayon / gunungan: tree-of-life mountain that opens every wayang night.
export function kayonSVG(cls = "") {
  return `<svg class="kayon ${cls}" viewBox="0 0 240 340" aria-hidden="true">
    <defs><linearGradient id="kayon-g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe9a8"/><stop offset=".6" stop-color="#e8a81c"/>
      <stop offset="1" stop-color="#8a5a08"/></linearGradient></defs>
    <path d="M120 4 Q150 60 196 118 Q232 166 226 226 Q220 292 168 322 L72 322
             Q20 292 14 226 Q8 166 44 118 Q90 60 120 4 Z"
          fill="url(#kayon-g)" opacity=".92"/>
    <g fill="none" stroke="${INK}" stroke-width="4" opacity=".65" stroke-linecap="round">
      <path d="M120 322 L120 120"/>
      <path d="M120 190 Q84 160 58 168 M120 190 Q156 160 182 168"/>
      <path d="M120 150 Q92 122 70 128 M120 150 Q148 122 170 128"/>
      <path d="M120 240 Q78 220 46 236 M120 240 Q162 220 194 236"/>
    </g>
    <g fill="${INK}" opacity=".8">
      <circle cx="120" cy="92" r="17"/><circle cx="76" cy="150" r="10"/>
      <circle cx="164" cy="150" r="10"/><circle cx="58" cy="216" r="9"/>
      <circle cx="182" cy="216" r="9"/><circle cx="120" cy="196" r="12"/>
    </g>
    <path d="M52 322 L188 322 L200 340 L40 340 Z" fill="#5e3c05"/>
  </svg>`;
}

// Suit icons drawn as bold carved shapes, readable at thumbnail size.
export function suitIcon(suit, cls = "") {
  const paths = {
    kris: `<path d="M32 4 Q40 22 32 40 Q24 58 32 76 L28 92 L24 76 Q16 58 24 40 Q16 22 24 4 Q28 12 32 4 Z"/>
           <rect x="14" y="90" width="28" height="8" rx="3"/><rect x="24" y="98" width="8" height="16" rx="3"/>`,
    shield: `<path d="M28 6 L50 14 L50 44 Q50 78 28 96 Q6 78 6 44 L6 14 Z"/>
             <path d="M28 20 L40 25 L40 44 Q40 66 28 78 Q16 66 16 44 L16 25 Z" fill="#241245" opacity=".55"/>
             <circle cx="28" cy="46" r="8" fill="#ffe9a8"/>`,
    gong: `<circle cx="28" cy="52" r="34"/><circle cx="28" cy="52" r="23" fill="#241245" opacity=".45"/>
           <circle cx="28" cy="52" r="11" fill="#ffe9a8"/>
           <path d="M8 22 L28 6 L48 22" fill="none" stroke-width="6" stroke="currentColor"/>`,
    offering: `<path d="M6 66 Q28 54 50 66 L44 92 L12 92 Z"/>
               <circle cx="18" cy="52" r="9"/><circle cx="34" cy="44" r="10"/><circle cx="44" cy="56" r="8"/>
               <path d="M28 40 Q24 22 14 14 M34 38 Q36 20 46 12" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`,
  };
  return `<svg class="suit-icon ${cls}" viewBox="0 0 56 118" width="64" aria-hidden="true"
    fill="currentColor">${paths[suit] || paths.kris}</svg>`;
}

// Hanging oil lamp (blencong) that lights the kelir.
export function lampSVG(cls = "") {
  return `<svg class="lamp ${cls}" viewBox="0 0 80 120" aria-hidden="true">
    <line x1="40" y1="0" x2="40" y2="34" stroke="#8a5a08" stroke-width="3"/>
    <path d="M14 66 Q40 44 66 66 L58 84 Q40 94 22 84 Z" fill="#b97e14"/>
    <path d="M40 36 Q52 54 40 68 Q28 54 40 36 Z" fill="#ffd166"/>
    <path d="M40 48 Q46 58 40 66 Q34 58 40 48 Z" fill="#fff3c4"/>
    <circle cx="40" cy="62" r="30" fill="#ffd166" opacity=".18"/>
  </svg>`;
}

// Banana-trunk base the puppets are stuck into, bottom of the screen.
export function trunkSVG(cls = "") {
  let cuts = "";
  for (let i = 0; i < 26; i++) {
    const x = 14 + i * 46;
    cuts += `<path d="M${x} 26 l10 -14 M${x + 18} 28 l8 -12" stroke="#3a6b1e" stroke-width="4" stroke-linecap="round"/>`;
  }
  return `<svg class="trunk ${cls}" viewBox="0 0 1200 44" preserveAspectRatio="none" aria-hidden="true">
    <rect x="0" y="18" width="1200" height="26" rx="12" fill="#5c8a3a"/>
    <rect x="0" y="18" width="1200" height="9" rx="4" fill="#7bc950"/>${cuts}</svg>`;
}

// Distant mountains, banyan trees and temple roofs behind the puppets.
export function scenerySVG(cls = "") {
  return `<svg class="scenery ${cls}" viewBox="0 0 980 150" preserveAspectRatio="none" aria-hidden="true">
    <g fill="#a8640c">
      <path d="M0 150 L120 62 L240 150 Z"/><path d="M150 150 L300 40 L450 150 Z" opacity=".75"/>
      <path d="M560 150 L700 48 L840 150 Z" opacity=".75"/><path d="M760 150 L880 66 L980 150 Z"/>
    </g>
    <g fill="#7a4d05">
      <path d="M60 150 L66 104 L54 84 L78 84 L70 104 L76 150 Z"/>
      <circle cx="66" cy="72" r="30"/><circle cx="40" cy="86" r="20"/><circle cx="94" cy="86" r="20"/>
      <path d="M906 150 L912 104 L900 84 L924 84 L916 104 L922 150 Z"/>
      <circle cx="912" cy="72" r="30"/><circle cx="886" cy="86" r="20"/><circle cx="940" cy="86" r="20"/>
      <path d="M452 150 L458 112 L522 112 L528 150 Z"/>
      <path d="M442 114 L490 84 L538 114 Z"/><path d="M458 92 L490 66 L522 92 Z"/>
    </g>
  </svg>`;
}
