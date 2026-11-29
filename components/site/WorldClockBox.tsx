"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CLIMATES, climateOf, describeWeather, partsIn } from "@/lib/weather-format";
import type { WorldClockData } from "@/lib/world-clock";

// Cities listed under the head office clock in the box
const SHOWN = ["Dubai", "London", "Tokyo", "New York"];

const HIDDEN_KEY = "gk-world-clock-hidden";

// Home page hero: a small glass box with a mini world map, the head office
// clock and weather, and a few other cities. Wide screens only (the strip
// under the hero covers phones). Visitors can hide it; the choice is kept
// in this browser.
export default function WorldClockBox({ data }: { data: WorldClockData }) {
  const [now, setNow] = useState<Date | null>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    setNow(new Date());
    try {
      setHidden(localStorage.getItem(HIDDEN_KEY) == "1");
    } catch {
      // storage blocked (private mode): just show the box
    }
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  function toggle(hide: boolean) {
    setHidden(hide);
    try {
      localStorage.setItem(HIDDEN_KEY, hide ? "1" : "0");
    } catch {
      // not saved - fine
    }
  }

  const hq = data.cities.find((city) => city.hq) ?? data.cities[0];
  const hqParts = now ? partsIn(hq.timeZone, now) : null;
  const hqWeather = hq.weather ? describeWeather(hq.weather.code, hq.weather.isDay) : null;
  const hqClimate = hq.weather ? climateOf(hq.weather.temperature, hq.weather.code) : null;
  const others = SHOWN.map((name) => data.cities.find((city) => city.city == name)).filter((city) => city != undefined);

  if (hidden) {
    return (
      <button
        type="button"
        onClick={() => toggle(false)}
        aria-label="Show the world clock"
        className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-950/60 px-4 py-2 text-sm text-white shadow-lg backdrop-blur-xl transition hover:border-gold-400/60"
      >
        <span aria-hidden="true">🌍</span>
        <span className="font-mono font-semibold tabular-nums">{hqParts ? hqParts.time : "--:--"}</span>
        {hq.weather ? <span className="text-white/75">{hq.weather.temperature}°</span> : null}
        <span className="text-xs font-semibold text-gold-400">Show</span>
      </button>
    );
  }

  return (
    <div className="w-80 overflow-hidden rounded-3xl border border-white/15 bg-navy-950/55 text-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
      <div className="flex items-center justify-between px-5 pt-4">
        <p className="text-[0.65rem] font-semibold tracking-[0.25em] text-gold-400 uppercase">World clock</p>
        <span className="flex items-center gap-3 text-xs">
          <Link href="/world-time" className="text-white/70 hover:text-gold-400">
            Open →
          </Link>
          <button type="button" onClick={() => toggle(true)} className="rounded-full bg-white/10 px-2.5 py-0.5 text-white/80 hover:bg-white/20" aria-label="Hide the world clock">
            Hide
          </button>
        </span>
      </div>

      <Link href="/world-time" aria-label="World time and weather - open the full page" className="block">
      <svg viewBox={`0 0 ${data.width} ${data.height}`} className="mt-1 h-auto w-full px-2" aria-hidden="true">
        <path d={data.land} fill="#ffffff" fillOpacity={0.14} />
        {data.cities.map((city) => {
          const climate = city.weather ? climateOf(city.weather.temperature, city.weather.code) : null;
          const colour = climate ? CLIMATES[climate].dot : "#d4a64a";
          return (
            <g key={city.city}>
              <circle cx={city.x} cy={city.y} r={city.hq ? 16 : 10} fill={colour} opacity={0.25} />
              <circle cx={city.x} cy={city.y} r={city.hq ? 9 : 6} fill={colour} stroke="#0b1530" strokeWidth={2} />
              {city.hq ? <circle cx={city.x} cy={city.y} r={18} fill="none" stroke={colour} strokeWidth={2.5} className="animate-ping origin-center [transform-box:fill-box]" /> : null}
            </g>
          );
        })}
      </svg>

      <div className="px-5 pb-4">
        <p className="text-xs text-white/60">{hq.city}, {hq.country}</p>
        <div className="flex items-end justify-between gap-3">
          <p className="font-mono text-4xl font-bold tabular-nums">
            {hqParts ? hqParts.time : "--:--"}
            <span className="ml-1 text-base text-white/50">{hqParts ? hqParts.seconds : ""}</span>
          </p>
          {hq.weather && hqWeather ? (
            <p className="text-right">
              <span className="text-2xl" aria-hidden="true">{hqWeather.icon}</span>
              <span className="ml-1 text-2xl font-semibold">{hq.weather.temperature}°</span>
            </p>
          ) : null}
        </div>
        <p className="flex items-center justify-between gap-2 text-xs text-white/70">
          <span>{hqParts ? hqParts.date : " "}</span>
          {hqClimate && hqWeather ? (
            <span className="rounded-full bg-white/10 px-2 py-0.5">
              {CLIMATES[hqClimate].icon} {CLIMATES[hqClimate].label} · {hqWeather.text}
            </span>
          ) : null}
        </p>

        <ul className="mt-3 grid grid-cols-2 gap-1.5 border-t border-white/10 pt-3">
          {others.map((city) => {
            const parts = now ? partsIn(city.timeZone, now) : null;
            const climate = city.weather ? climateOf(city.weather.temperature, city.weather.code) : null;
            return (
              <li key={city.city} className="flex items-center justify-between gap-2 rounded-xl bg-white/5 px-2.5 py-1.5 text-xs">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: climate ? CLIMATES[climate].dot : "#d4a64a" }} />
                  <span className="truncate text-white/75">{city.city}</span>
                </span>
                <span className="shrink-0 font-mono font-semibold tabular-nums">
                  {parts ? parts.time : "--:--"}
                  {city.weather ? <span className="ml-1 font-sans font-normal text-white/60">{city.weather.temperature}°</span> : null}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      </Link>
    </div>
  );
}
