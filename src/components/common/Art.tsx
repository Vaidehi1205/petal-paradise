import { memo, useMemo } from "react";
import { artURL, type ArtKind } from "../../game/engine/sprites";

interface Props { kind: ArtKind; id: string; size?: number; silhouette?: boolean; className?: string; title?: string }

/** Procedurally painted illustration rendered once to an image and cached. */
export const Art = memo(function Art({ kind, id, size = 64, silhouette, className = "", title }: Props) {
  const src = useMemo(() => artURL(kind, id, size), [kind, id, size]);
  return (
    <img
      src={src}
      width={size}
      height={size}
      alt={silhouette ? "Undiscovered flower" : title ?? ""}
      draggable={false}
      className={className}
      style={silhouette ? { filter: "brightness(0) opacity(0.28)" } : undefined}
    />
  );
});
