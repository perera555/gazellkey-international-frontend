"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Lightbox, Tile } from "@/components/site/PhotoGallery";
import { GalleryPhoto } from "@/lib/types";

const SPEED = 40; // pixels per second while gliding on its own

// The moving photo strip of the home-page gallery band:
//  - glides across on its own, endlessly (pauses while pointed at or touched)
//  - ‹ › buttons slide it one photo back or forward
//  - country buttons (Thailand, Cambodia ...) switch to that country's photos
//  - clicking a photo opens the full-screen viewer
// People who prefer less motion get a still strip they move with the buttons.
export default function GalleryMover({
  photos,
  countries,
  allLabel = "All countries",
  groupBy = "country",
}: {
  photos: GalleryPhoto[];
  countries: [string, number][]; // [country (or year), photo count] - the buttons
  allLabel?: string;
  groupBy?: "country" | "year"; // what the buttons choose
}) {
  const [country, setCountry] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const shown = useMemo(
    () => (country ? photos.filter((photo) => (groupBy == "year" ? photo.takenAt?.slice(0, 4) : photo.country) == country) : photos),
    [photos, country, groupBy],
  );

  // repeat short lists so one copy is always wider than the screen
  const copy = useMemo(() => {
    if (shown.length == 0) return [];
    const repeat = Math.max(1, Math.ceil(10 / shown.length));
    return Array.from({ length: repeat }, () => shown.map((photo, index) => ({ photo, index }))).flat();
  }, [shown]);

  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0); // how far the strip has moved (px)
  const target = useRef<number | null>(null); // where a ‹ › click is sliding it to
  const paused = useRef(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // a new country: start again from the first photo
  useEffect(() => {
    offset.current = 0;
    target.current = null;
  }, [country]);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    function tick(now: number) {
      const element = track.current;
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (element) {
        const loop = element.scrollWidth / 2; // width of one copy (the strip is shown twice)
        if (target.current != null) {
          const distance = target.current - offset.current;
          offset.current += distance * Math.min(1, seconds * 9);
          if (Math.abs(distance) < 0.5) {
            offset.current = target.current;
            target.current = null;
          }
        } else if (!paused.current && !still) {
          offset.current += SPEED * seconds;
        }
        if (loop > 0 && target.current == null) {
          offset.current = ((offset.current % loop) + loop) % loop; // seamless loop both ways
        }
        element.style.transform = `translate3d(${-offset.current}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still]);

  function step(direction: 1 | -1) {
    const item = track.current?.firstElementChild as HTMLElement | null;
    const width = item ? item.getBoundingClientRect().width + 20 : 340;
    target.current = (target.current ?? offset.current) + direction * width;
  }

  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-white/10 text-2xl text-white backdrop-blur transition hover:border-gold-400 hover:bg-gold-500 hover:text-navy-950";

  return (
    <div>
      {countries.length > 0 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a country">
          {[[null, countries.reduce((sum, [, count]) => sum + count, 0)] as [string | null, number], ...countries].map(([name, count]) => {
            const active = country == name;
            return (
              <button
                key={name ?? "all"}
                type="button"
                aria-pressed={active}
                onClick={() => setCountry(name)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium backdrop-blur transition ${
                  active ? "border-gold-400 bg-gold-500 text-navy-950" : "border-white/15 bg-white/5 text-white hover:border-gold-400"
                }`}
              >
                <span aria-hidden="true">{name ? (groupBy == "year" ? "📅" : "📍") : "🌍"}</span>
                {name ?? allLabel}
                <span className="text-xs opacity-60">{count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="relative mt-8">
        <div
          className="marquee-stage overflow-hidden"
          onPointerEnter={() => (paused.current = true)}
          onPointerLeave={() => (paused.current = false)}
          onFocus={() => (paused.current = true)}
          onBlur={() => (paused.current = false)}
        >
          <div className="marquee-row">
            <div key={country ?? "all"} ref={track} className="rise flex w-max gap-5 py-3 will-change-transform">
              {[0, 1].map((half) =>
                copy.map(({ photo, index }, position) => (
                  <div key={`${half}-${position}-${photo.id}`} className="marquee-item" aria-hidden={half == 1 ? true : undefined}>
                    <Tile photo={photo} onOpen={() => setOpen(index)} className="h-full" />
                  </div>
                )),
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4">
          <button type="button" onClick={() => step(-1)} className={arrow} aria-label="Previous photo">
            ‹
          </button>
          <span className="min-w-32 text-center text-sm text-white/70">
            {country ?? allLabel} · {shown.length}
          </span>
          <button type="button" onClick={() => step(1)} className={arrow} aria-label="Next photo">
            ›
          </button>
        </div>
      </div>

      {open != null ? <Lightbox photos={shown} start={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}
