import type { Currency, Rarity } from "../../game/data/flowers";
import { RARITY_META } from "../../game/data/flowers";
import { fmtNum } from "../../game/utils/helpers";

export function CoinIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="9.5" fill="#F2C14E" stroke="#8a6a1a" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="6" fill="none" stroke="#C48F1E" strokeWidth="1.3" strokeDasharray="2 2" />
      <path d="M8 8.5c1.5-1.6 3.2-2 4.8-1.8" stroke="#FFF3B0" strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function PetalIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3c5 2 8 7 6 12-1.5 4-5 6-6 6s-4.5-2-6-6C4 10 7 5 12 3z" fill="#E9B8C7" stroke="#B5607F" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 6c-1 4-1 8 0 12" stroke="#B5607F" strokeWidth="1.2" strokeLinecap="round" fill="none" />
      <path d="M8.5 8.5c.5-1.3 1.5-2.3 2.8-3" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity=".8" />
    </svg>
  );
}

export function CurrencyIcon({ currency, size = 20 }: { currency: Currency; size?: number }) {
  return currency === "coins" ? <CoinIcon size={size} /> : <PetalIcon size={size} />;
}

export function Price({ amount, currency, size = 18 }: { amount: number; currency: Currency; size?: number }) {
  return (
    <span className="inline-flex items-center gap-1 font-extrabold">
      <CurrencyIcon currency={currency} size={size} />
      {fmtNum(amount)}
    </span>
  );
}

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  const m = RARITY_META[rarity];
  return (
    <span className="inline-block rounded-full px-2.5 py-0.5 text-[0.65rem] font-extrabold uppercase tracking-wide border-2" style={{ background: m.bg, color: m.color, borderColor: m.color + "99" }}>
      {m.label}
    </span>
  );
}
