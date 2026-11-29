"use client";

import { useEffect, useState } from "react";
import { useGame } from "@/game/GameContext";
import { Overlay } from "@/components/ui/Overlay";
import { sfx } from "@/lib/sfx";
import { PhotoScene } from "./DeskArt";

export function PhotoViewer({ id }: { id: string }) {
  const { caseDef, closeOverlay, readItem, openOverlay, t } = useGame();
  const [flipped, setFlipped] = useState(false);
  const idx = caseDef.photos.findIndex((p) => p.id === id);
  const photo = caseDef.photos[idx];

  useEffect(() => {
    setFlipped(false);
    if (photo) readItem(photo.id, photo.grants);
  }, [photo, readItem]);

  if (!photo) return null;
  const next = caseDef.photos[(idx + 1) % caseDef.photos.length];

  return (
    <Overlay label={photo.title} onClose={closeOverlay}>
      <figure
        key={photo.id + String(flipped)}
        className={`paper ${flipped ? "photo-back photo-print" : photo.image ? "photo-print photo-print--image" : "photo-print"}`}
      >
        {!flipped ? (
          <>
            {photo.image ? (
              // The painted print already has its own paper border.
              // eslint-disable-next-line @next/next/no-img-element
              <img className="photo-print__art" src={`/art/${photo.image}`} alt={photo.title} draggable={false} />
            ) : (
              <div className="photo-print__img">
                <PhotoScene scene={photo.scene} />
              </div>
            )}
            <figcaption className="mt-4 text-[15px] leading-snug">
              <strong style={{ fontFamily: "var(--font-typewriter)" }}>{photo.title}.</strong> {photo.caption}
            </figcaption>
          </>
        ) : (
          <div className="min-h-[300px] flex flex-col justify-between">
            <div className="text-[12px] tracking-[0.2em] opacity-60" style={{ fontFamily: "var(--font-typewriter)" }}>
              TRACE · {t("photo").toUpperCase()} {idx + 1}
            </div>
            <p className="handwriting text-[30px] leading-tight my-10">{photo.back}</p>
            <div className="text-[12px] opacity-60" style={{ fontFamily: "var(--font-typewriter)" }}>
              {caseDef.briefing.location}
            </div>
          </div>
        )}
        <div className="flex gap-3 mt-4 justify-end">
          <button
            type="button"
            className="paper-btn"
            onClick={() => {
              sfx.paper();
              setFlipped((f) => !f);
            }}
          >
            {flipped ? t("turnBack") : t("turnOver")}
          </button>
          {caseDef.photos.length > 1 && (
            <button
              type="button"
              className="paper-btn"
              onClick={() => {
                sfx.paper();
                openOverlay({ type: "photo", id: next.id });
              }}
            >
              {t("nextPhoto")}
            </button>
          )}
        </div>
      </figure>
    </Overlay>
  );
}
