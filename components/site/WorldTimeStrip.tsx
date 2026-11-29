"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CLIMATES, climateOf, describeWeather, partsIn } from "@/lib/weather-format";
import type { WorldClockData } from "@/lib/world-clock";

// Home page: a band of small live clocks with today's weather, under the hero.
// Scrolls sideways on small screens; the full page is /world-time.
export default function WorldTimeStrip({ data }: { data: WorldClockData }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section aria-label="World time and weather" className="border-y border-white/10 bg-navy-950 text-white">
      <div className="container-page flex items-center gap-4 py-3">
        <Link
          href="/world-time"
          className="hidden shrink-0 items-center gap-2 rounded-full bg-gold-500 px-4 py-2 text-xs font-bold text-navy-950 transition hover:bg-gold-400 md:inline-flex"
        >
          <span aria-hidden="true">🌍</span> World time & weather →
        </Link>
        <ul className="flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {data.cities.map((city) => {
            const parts = now ? partsIn(city.timeZone, now) : null;
            const climate = city.weather ? climateOf(city.weather.temperature, city.weather.code) : null;
            const weather = city.weather ? describeWeather(city.weather.code, city.weather.isDay) : null;
            return (
              <li key={city.city} className="snap-start">
                <Link
                  href="/world-time"
                  title={`${city.city}, ${city.country}${weather ? ` - ${weather.text}` : ""}`}
                  className={`flex items-center gap-2 rounded-xl px-3 py-1.5 whitespace-nowrap ring-1 transition hover:bg-white/10 ${
                    city.hq ? "bg-white/10 ring-gold-400/60" : "ring-white/10"
                  }`}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: climate ? CLIMATES[climate].dot : "#d4a64a" }} aria-hidden="true" />
                  <span className="text-xs text-white/70">{city.city}</span>
                  <span className="font-mono text-sm font-bold tabular-nums">{parts ? parts.time : "--:--"}</span>
                  {city.weather && weather ? (
                    <span className="text-xs text-white/80">
                      <span aria-hidden="true">{weather.icon}</span> {city.weather.temperature}°
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
        <Link href="/world-time" className="shrink-0 text-xs font-semibold text-gold-400 md:hidden">
          All →
        </Link>
      </div>
    </section>
  );
}
