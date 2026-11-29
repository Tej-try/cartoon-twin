// Main cartoon representations and decorative sticker poses (SVG data URIs / assets).

const getBase = () => (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");

// Main cartoon character images pointing to ref-01 from each character folder
export const CHARACTER_MAIN_AVATARS: Record<string, string> = {
  shinchan: `${getBase()}/assets/characters/shinchan/ref-01.png`,
  doraemon: `${getBase()}/assets/characters/doraemon/ref-01.webp`,
  hattori: `${getBase()}/assets/characters/hattori/ref-01.jpg`,
};

export const art = (k: string): string => {
  // If character ID, return ref-01 image representing the cartoon
  if (CHARACTER_MAIN_AVATARS[k]) {
    return CHARACTER_MAIN_AVATARS[k];
  }

  // Decorative stickers and accessories
  const svgs: Record<string, string> = {
    wave: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id="gW" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFE0ED"/>
          <stop offset="100%" stop-color="#FFB3D1"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#gW)" stroke="#FF6584" stroke-width="3" stroke-dasharray="4 6"/>
      <text x="60" y="74" font-size="48" text-anchor="middle">👋</text>
      <path d="M96 28 L98 34 L104 36 L98 38 L96 44 L94 38 L88 36 L94 34 Z" fill="#FFD166"/>
      <path d="M24 84 L25 88 L29 89 L25 90 L24 94 L23 90 L19 89 L23 88 Z" fill="#FFD166"/>
    </svg>`,

    dance: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id="gD" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#E9DDFE"/>
          <stop offset="100%" stop-color="#C5A3FF"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#gD)" stroke="#9D4EDD" stroke-width="3" stroke-dasharray="4 6"/>
      <text x="60" y="74" font-size="48" text-anchor="middle">💃</text>
      <text x="96" y="44" font-size="20">🎵</text>
      <text x="24" y="50" font-size="18">✨</text>
    </svg>`,

    run: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id="gR" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFE5D9"/>
          <stop offset="100%" stop-color="#FFCAD4"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#gR)" stroke="#FF758F" stroke-width="3" stroke-dasharray="4 6"/>
      <text x="60" y="74" font-size="48" text-anchor="middle">🏃</text>
      <text x="20" y="80" font-size="18">💨</text>
    </svg>`,

    laugh: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id="gL" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFF0F6"/>
          <stop offset="100%" stop-color="#FFD1E2"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#gL)" stroke="#F45F9A" stroke-width="3" stroke-dasharray="4 6"/>
      <text x="60" y="74" font-size="48" text-anchor="middle">😆</text>
      <text x="94" y="40" font-size="20">💖</text>
    </svg>`,

    sit: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <radialGradient id="gS" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#E2F0D9"/>
          <stop offset="100%" stop-color="#C5E0B4"/>
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="54" fill="url(#gS)" stroke="#70AD47" stroke-width="3" stroke-dasharray="4 6"/>
      <text x="60" y="74" font-size="48" text-anchor="middle">🍵</text>
      <text x="88" y="44" font-size="18">🌸</text>
    </svg>`,

    ribbon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80">
      <defs>
        <linearGradient id="rbGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FF8FB8"/>
          <stop offset="100%" stop-color="#F45F9A"/>
        </linearGradient>
      </defs>
      <path d="M50 35 C38 10 10 20 20 45 C28 55 45 42 50 38 C55 42 72 55 80 45 C90 20 62 10 50 35 Z" fill="url(#rbGrad)" stroke="#D81B60" stroke-width="2"/>
      <circle cx="50" cy="38" r="8" fill="#FF4081" stroke="#C2185B" stroke-width="2"/>
      <path d="M44 44 L32 70 L46 64 L52 72 L48 46" fill="url(#rbGrad)"/>
      <path d="M56 44 L68 70 L54 64 L48 72 L52 46" fill="url(#rbGrad)"/>
    </svg>`,
  };

  const raw = svgs[k] ?? svgs.wave;
  return `data:image/svg+xml,${encodeURIComponent(raw)}`;
};
