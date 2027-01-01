import { WARDROBE_MAP } from "../../game/data/worldFeatures";
import type { AvatarState } from "../../store/featureStore";

/** Charming hand-drawn storybook avatar rendered in SVG from the player's equipped wardrobe. */
export function AvatarPreview({ avatar, size = 180 }: { avatar: AvatarState; size?: number }) {
  const hair = WARDROBE_MAP[avatar.hairColor]?.color ?? "#7C563C";
  const outfit = WARDROBE_MAP[avatar.outfit];
  const apron = WARDROBE_MAP[avatar.apron];
  const boots = WARDROBE_MAP[avatar.boots]?.color ?? "#8C6244";
  const hat = WARDROBE_MAP[avatar.hat];
  const bag = WARDROBE_MAP[avatar.bag];
  const acc = WARDROBE_MAP[avatar.accessory];

  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 120 144" role="img" aria-label="Gardener avatar preview">
      {/* Ground shadow */}
      <ellipse cx="60" cy="132" rx="28" ry="7" fill="rgba(83,107,80,0.22)" />

      {/* Back hair styles */}
      {avatar.hairStyle === "hs_waves" && (
        <path d="M35 46 C30 70 30 88 38 92 L82 92 C90 88 90 70 85 46 Z" fill={hair} stroke="#3f2d20" strokeWidth="2" />
      )}
      {avatar.hairStyle === "hs_braid" && (
        <g>
          <path d="M78 55 Q88 70 84 86 Q82 95 86 102" stroke={hair} strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M78 55 Q88 70 84 86 Q82 95 86 102" stroke="#3f2d20" strokeWidth="1.5" strokeDasharray="3 5" fill="none" />
          <circle cx="86" cy="103" r="4" fill="#E9B8C7" stroke="#536B50" strokeWidth="1.5" />
        </g>
      )}
      {avatar.hairStyle === "hs_bun" && (
        <circle cx="60" cy="24" r="11" fill={hair} stroke="#3f2d20" strokeWidth="2" />
      )}

      {/* Bag behind body */}
      {avatar.bag === "bag_basket" && (
        <g>
          <path d="M80 86 Q95 78 96 96 L82 102 Z" fill={bag.color} stroke="#5E4028" strokeWidth="2" />
          <circle cx="88" cy="86" r="4" fill="#EDA3BC" />
          <circle cx="93" cy="88" r="3.5" fill="#F2C84B" />
        </g>
      )}
      {avatar.bag === "bag_satchel" && (
        <rect x="78" y="88" width="18" height="16" rx="4" fill={bag.color} stroke="#4f3322" strokeWidth="2" />
      )}

      {/* Legs & Boots */}
      <rect x="46" y="106" width="11" height="18" rx="4" fill="#F6DFC9" stroke="#536B50" strokeWidth="1.5" />
      <rect x="63" y="106" width="11" height="18" rx="4" fill="#F6DFC9" stroke="#536B50" strokeWidth="1.5" />
      <path d="M44 118 h14 v11 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 z" fill={boots} stroke="#3f3322" strokeWidth="2" />
      <path d="M62 118 h14 v11 a4 4 0 0 1 -4 4 h-8 a4 4 0 0 1 -4 -4 z" fill={boots} stroke="#3f3322" strokeWidth="2" />

      {/* Outfit / Dress */}
      <path
        d="M42 74 Q60 68 78 74 L86 112 Q60 118 34 112 Z"
        fill={outfit?.color ?? "#A8C99F"}
        stroke="#536B50"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Collar */}
      <path d="M49 72 Q60 80 71 72" fill={outfit?.accent ?? "#FFF9F0"} stroke="#536B50" strokeWidth="1.6" />

      {/* Apron */}
      {avatar.apron !== "ap_none" && (
        <g>
          <path d="M48 76 L72 76 L76 106 Q60 110 44 106 Z" fill={apron?.color ?? "#F7EAD2"} stroke="#536B50" strokeWidth="1.8" />
          <rect x="52" y="88" width="16" height="11" rx="3" fill="rgba(255,255,255,0.45)" stroke="#536B50" strokeWidth="1.2" />
          {avatar.apron === "ap_daisy" && <circle cx="60" cy="93.5" r="3" fill="#F2C84B" stroke="#8a6a1a" strokeWidth="1" />}
        </g>
      )}

      {/* Scarf accessory */}
      {avatar.accessory === "acc_scarf" && (
        <path d="M47 68 Q60 76 73 68 L74 75 Q60 82 46 75 Z" fill={acc?.color ?? "#F4C84E"} stroke="#8a6a1a" strokeWidth="1.5" />
      )}

      {/* Arms */}
      <path d="M42 76 Q30 88 33 100" stroke="#F6DFC9" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M78 76 Q90 88 87 100" stroke="#F6DFC9" strokeWidth="8" strokeLinecap="round" fill="none" />

      {/* Head */}
      <circle cx="60" cy="48" r="22" fill="#FBE6D1" stroke="#536B50" strokeWidth="2.2" />
      {/* Rosy cheeks */}
      <ellipse cx="48" cy="53" rx="4" ry="2.4" fill="#F2B4C2" opacity="0.7" />
      <ellipse cx="72" cy="53" rx="4" ry="2.4" fill="#F2B4C2" opacity="0.7" />
      {/* Eyes & Smile */}
      <circle cx="52" cy="48" r="2.6" fill="#3f3322" />
      <circle cx="68" cy="48" r="2.6" fill="#3f3322" />
      <circle cx="51" cy="47" r="0.9" fill="#FFF" />
      <circle cx="67" cy="47" r="0.9" fill="#FFF" />
      <path d="M55 56 Q60 61 65 56" fill="none" stroke="#6E4D37" strokeWidth="2" strokeLinecap="round" />

      {/* Glasses */}
      {avatar.accessory === "acc_glasses" && (
        <g stroke="#8a6a1a" strokeWidth="1.8" fill="none">
          <circle cx="52" cy="48" r="6" />
          <circle cx="68" cy="48" r="6" />
          <line x1="58" y1="48" x2="62" y2="48" />
        </g>
      )}

      {/* Front hair bangs */}
      <path d="M38 45 Q40 24 60 25 Q80 24 82 45 Q74 36 60 39 Q46 36 38 45 Z" fill={hair} stroke="#3f2d20" strokeWidth="2" />
      {avatar.hairStyle === "hs_bob" && (
        <>
          <path d="M38 42 Q35 58 41 62" stroke={hair} strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M82 42 Q85 58 79 62" stroke={hair} strokeWidth="6" strokeLinecap="round" fill="none" />
        </>
      )}

      {/* Blossom hairpin */}
      {avatar.accessory === "acc_pin" && (
        <g transform="translate(74, 34)">
          <circle cx="0" cy="0" r="5" fill="#F2A8BF" stroke="#B5607F" strokeWidth="1.3" />
          <circle cx="0" cy="0" r="2" fill="#F2C84B" />
        </g>
      )}

      {/* Hats */}
      {avatar.hat === "hat_straw" && (
        <g>
          <ellipse cx="60" cy="30" rx="34" ry="8" fill={hat?.color ?? "#E8C884"} stroke="#8A6A3A" strokeWidth="2" />
          <path d="M40 29 Q42 12 60 12 Q78 12 80 29 Z" fill={hat?.color ?? "#E8C884"} stroke="#8A6A3A" strokeWidth="2" />
          <path d="M41 26 Q60 31 79 26" stroke={hat?.accent ?? "#D98BA0"} strokeWidth="4" fill="none" />
        </g>
      )}
      {avatar.hat === "hat_beret" && (
        <g>
          <ellipse cx="58" cy="26" rx="24" ry="10" fill={hat?.color ?? "#89B080"} stroke="#536B50" strokeWidth="2" />
          <path d="M58 16 Q60 10 64 11" stroke="#536B50" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </g>
      )}
      {avatar.hat === "hat_witch" && (
        <g>
          <ellipse cx="60" cy="30" rx="32" ry="7" fill={hat?.color ?? "#8A71B0"} stroke="#4E3B6E" strokeWidth="2" />
          <path d="M43 29 L60 2 L77 29 Z" fill={hat?.color ?? "#8A71B0"} stroke="#4E3B6E" strokeWidth="2" />
          <path d="M47 25 Q60 29 73 25" stroke={hat?.accent ?? "#F3DFAC"} strokeWidth="3.5" fill="none" />
        </g>
      )}
    </svg>
  );
}
