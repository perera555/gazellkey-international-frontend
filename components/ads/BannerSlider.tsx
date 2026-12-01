"use client";

import { useEffect, useState } from "react";
import type { Banner } from "@/lib/banners";

// Home page slider: big banners that change every 6 seconds (pause on hover),
// with arrows and dots. Paid ads show "Sponsored · <name>".
export default function BannerSlider({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = banners.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % count), 6000);
    return () => clearInterval(timer);
  }, [count, paused]);

  if (count == 0) return null;
  const go = (by: number) => setIndex((current) => (current + by + count) % count);

  return (
    <section aria-label="Offers and ads" aria-roledescription="carousel" className="container-page py-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="relative overflow-hidden rounded-3xl shadow-[0_30px_60px_-30px_rgba(6,11,26,0.8)]">
        <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${index * 100}%)` }}>
          {banners.map((banner, at) => {
            const external = banner.linkUrl ? /^https?:\/\//.test(banner.linkUrl) : false;
            return (
              <div
                key={banner.id}
                className="relative flex min-h-64 w-full shrink-0 items-end bg-linear-to-br from-navy-800 via-navy-900 to-navy-950 sm:min-h-80"
                aria-hidden={at != index}
                role="group"
                aria-roledescription="slide"
                aria-label={`${at + 1} of ${count}`}
              >
                {banner.image ? (
                  // Banner pictures can be uploaded or links, so a plain <img>
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={banner.image} alt="" className="absolute inset-0 h-full w-full object-cover" loading={at == 0 ? "eager" : "lazy"} />
                ) : (
                  <div className="grid-floor" aria-hidden="true" />
                )}
                <div className="absolute inset-0 bg-linear-to-r from-navy-950/90 via-navy-950/55 to-transparent" />
                <div className="relative max-w-2xl p-6 text-white sm:p-10">
                  {banner.sponsor ? (
                    <p className="mb-3 inline-flex rounded-full bg-white/15 px-3 py-1 text-[0.7rem] font-semibold tracking-wide uppercase backdrop-blur">
                      Sponsored · {banner.sponsor}
                    </p>
                  ) : null}
                  <h2 className="text-3d font-display text-3xl leading-tight sm:text-5xl">{banner.title}</h2>
                  {banner.text ? <p className="mt-3 text-white/85 sm:text-lg">{banner.text}</p> : null}
                  {banner.linkUrl ? (
                    <a
                      href={banner.linkUrl}
                      target={external ? "_blank" : undefined}
                      rel={external ? "noopener sponsored" : undefined}
                      tabIndex={at == index ? 0 : -1}
                      className="btn-gold mt-6"
                    >
                      {banner.buttonText || "See more"} →
                    </a>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        {count > 1 ? (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous" className="absolute top-1/2 left-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-navy-950/60 text-white backdrop-blur hover:bg-gold-500 hover:text-navy-950">
              ‹
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next" className="absolute top-1/2 right-3 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-navy-950/60 text-white backdrop-blur hover:bg-gold-500 hover:text-navy-950">
              ›
            </button>
            <div className="absolute right-0 bottom-4 left-0 flex justify-center gap-2">
              {banners.map((banner, at) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => setIndex(at)}
                  aria-label={`Show banner ${at + 1}`}
                  aria-current={at == index}
                  className={`h-2.5 rounded-full transition-all ${at == index ? "w-8 bg-gold-400" : "w-2.5 bg-white/60"}`}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
