"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Stars from "@/components/site/Stars";
import { Lang } from "@/lib/i18n";
import { sourceText } from "@/lib/review-words";
import { Review } from "@/lib/types";

const SPEED = 35; // pixels per second while gliding on its own

// Reviews gliding across the screen, endlessly (pauses while pointed at,
// touched or focused); ‹ › slide one card back or forward. A long review
// is cut short on the card - "Read more" opens the whole text.
// People who prefer less motion get a still row they move with the buttons.
export default function ReviewsMover({ reviews, lang }: { reviews: Review[]; lang: Lang }) {
  const [open, setOpen] = useState<Review | null>(null);
  const copy = useMemo(() => {
    if (reviews.length == 0) return [];
    const repeat = Math.max(1, Math.ceil(8 / reviews.length));
    return Array.from({ length: repeat }, () => reviews).flat();
  }, [reviews]);

  const track = useRef<HTMLDivElement>(null);
  const offset = useRef(0);
  const target = useRef<number | null>(null);
  const paused = useRef(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    function tick(now: number) {
      const element = track.current;
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (element) {
        const loop = element.scrollWidth / 2; // the cards are shown twice
        if (target.current != null) {
          const distance = target.current - offset.current;
          offset.current += distance * Math.min(1, seconds * 9);
          if (Math.abs(distance) < 0.5) {
            offset.current = target.current;
            target.current = null;
          }
        } else if (!paused.current && !still && open == null) {
          offset.current += SPEED * seconds;
        }
        if (loop > 0 && target.current == null) {
          offset.current = ((offset.current % loop) + loop) % loop;
        }
        element.style.transform = `translate3d(${-offset.current}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still, open]);

  useEffect(() => {
    if (open == null) return;
    const onKey = (event: KeyboardEvent) => event.key == "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function step(direction: 1 | -1) {
    const item = track.current?.firstElementChild as HTMLElement | null;
    const width = item ? item.getBoundingClientRect().width + 20 : 380;
    target.current = (target.current ?? offset.current) + direction * width;
  }

  if (reviews.length == 0) return null;
  const arrow = "grid h-12 w-12 place-items-center rounded-full border border-navy-900/15 bg-white text-2xl text-navy-900 shadow-sm transition hover:border-gold-500 hover:bg-gold-500 hover:text-navy-950";

  return (
    <div>
      <div
        className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]"
        onPointerEnter={() => (paused.current = true)}
        onPointerLeave={() => (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
      >
        <div ref={track} className="flex w-max items-stretch gap-5 py-4 will-change-transform">
          {[0, 1].map((half) =>
            copy.map((review, position) => (
              <div key={`${half}-${position}-${review.id}`} className="w-[19rem] shrink-0 sm:w-[23rem]" aria-hidden={half == 1 ? true : undefined}>
                <Card review={review} lang={lang} onMore={() => setOpen(review)} tabbable={half == 0} />
              </div>
            )),
          )}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" onClick={() => step(-1)} className={arrow} aria-label="Previous review">‹</button>
        <button type="button" onClick={() => step(1)} className={arrow} aria-label="Next review">›</button>
      </div>

      {open ? (
        <div role="dialog" aria-modal="true" aria-label={open.author} className="fixed inset-0 z-[60] grid place-items-center bg-navy-950/80 p-4 backdrop-blur-sm" onClick={() => setOpen(null)}>
          <div className="card-3d relative max-h-[85vh] w-full max-w-2xl overflow-y-auto p-8" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setOpen(null)} className="absolute top-4 right-4 grid h-9 w-9 place-items-center rounded-full bg-navy-50 text-navy-900 hover:bg-navy-100" aria-label="Close" autoFocus>✕</button>
            <Stars rating={open.rating} size={20} />
            {open.title ? <h3 className="mt-3 text-lg font-semibold text-navy-950">{open.title}</h3> : null}
            <p className="mt-3 leading-7 whitespace-pre-line text-slate-700">{open.body}</p>
            <Author review={open} lang={lang} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Card({ review, lang, onMore, tabbable }: { review: Review; lang: Lang; onMore: () => void; tabbable: boolean }) {
  const long = review.body.length > 230;
  return (
    <figure className="card-3d flex h-full flex-col p-6">
      <div className="flex items-center justify-between">
        <Stars rating={review.rating} />
        <span className="font-serif text-4xl leading-none text-gold-400" aria-hidden="true">&ldquo;</span>
      </div>
      {review.title ? <p className="mt-2 font-semibold text-navy-950">{review.title}</p> : null}
      <blockquote className="mt-2 line-clamp-5 text-[0.95rem] leading-7 text-slate-700">{review.body}</blockquote>
      {long ? (
        <button type="button" onClick={onMore} tabIndex={tabbable ? 0 : -1} className="mt-1 self-start text-sm font-semibold text-gold-700 hover:underline">
          Read more →
        </button>
      ) : null}
      <div className="mt-auto">
        <Author review={review} lang={lang} />
      </div>
    </figure>
  );
}

function Author({ review, lang }: { review: Review; lang: Lang }) {
  const initials = review.author.split(/\s+/).map((part) => part.charAt(0)).join("").slice(0, 2).toUpperCase();
  const note = review.source
    ? sourceText(review.source, lang)
    : review.country ?? new Date(review.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  return (
    <figcaption className="mt-5 flex items-center gap-3 border-t border-ivory-200 pt-4">
      {review.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={review.photo} alt="" loading="lazy" className="h-11 w-11 shrink-0 rounded-full object-cover object-top ring-2 ring-gold-400/60" />
      ) : (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy-950 text-sm font-bold text-gold-400 ring-2 ring-gold-400/60" aria-hidden="true">
          {initials}
        </span>
      )}
      <span className="min-w-0">
        <span className="block truncate font-semibold text-navy-950">{review.author}</span>
        <span className="block truncate text-xs text-slate-500">{note}</span>
      </span>
    </figcaption>
  );
}
