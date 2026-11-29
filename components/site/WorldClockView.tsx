"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { describeWeather, partsIn } from "@/lib/weather-format";
import type { WorldClockData } from "@/lib/world-clock";

// The map with a dot per city, and a tile per city with its local time,
// date and current weather. Times tick in the visitor's browser.
export default function WorldClockView({ data, title, text }: { data: WorldClockData; title: string; text: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hq = data.cities.find((city) => city.hq);
  const hqParts = hq && now ? partsIn(hq.timeZone, now) : null;

  return (
    <section className="card overflow-hidden" aria-labelledby="world-clock-title">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2 id="world-clock-title" className="text-lg font-semibold text-navy-950">{title}</h2>
          <p className="text-sm text-slate-600">{text}</p>
          <Link href="/world-time" className="mt-1 inline-block text-sm font-medium text-gold-600 hover:underline">
            Open the full world time & weather page →
          </Link>
        </div>
        {hq ? (
          <div className="text-right">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{hq.city} office</p>
            <p className="font-mono text-2xl font-bold text-navy-950 tabular-nums">{hqParts ? hqParts.time : "--:--"}</p>
            <p className="text-xs text-slate-500">{hqParts ? hqParts.date : " "}</p>
          </div>
        ) : null}
      </div>

      <div className="bg-navy-950 px-2 py-3 sm:px-4">
        <svg viewBox={`0 0 ${data.width} ${data.height}`} className="h-auto w-full" role="img" aria-label="World map with the cities below">
          <path d={data.land} fill="#1b2a4d" />
          <path d={data.borders} fill="none" stroke="#0b1530" strokeWidth={0.6} />
          {data.cities.map((city) => {
            const day = now ? partsIn(city.timeZone, now).isDayHour : true;
            return (
              <g key={city.city}>
                <title>{`${city.city}, ${city.country}`}</title>
                {city.hq ? <circle cx={city.x} cy={city.y} r={11} fill="#d4a64a" opacity={0.25} className="animate-ping origin-center [transform-box:fill-box]" /> : null}
                <circle cx={city.x} cy={city.y} r={city.hq ? 6 : 4} fill={day ? "#d4a64a" : "#8ea2d8"} stroke="#0b1530" strokeWidth={1.5} />
                {city.label ? (
                  <text
                    x={city.x + city.label.dx}
                    y={city.y + city.label.dy}
                    textAnchor={city.label.anchor}
                    className="hidden fill-white/85 text-[13px] font-semibold sm:block"
                  >
                    {city.city}
                    {now ? ` ${partsIn(city.timeZone, now).time}` : ""}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        <p className="mt-1 flex justify-center gap-4 text-[0.7rem] text-white/60">
          <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#d4a64a]" />Daytime</span>
          <span><span className="mr-1 inline-block h-2 w-2 rounded-full bg-[#8ea2d8]" />Night</span>
        </p>
      </div>

      <ul className="grid gap-px bg-slate-100 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {data.cities.map((city) => {
          const parts = now ? partsIn(city.timeZone, now) : null;
          const weather = city.weather ? describeWeather(city.weather.code, city.weather.isDay) : null;
          return (
            <li key={city.city} className={`flex items-center justify-between gap-3 px-4 py-3 ${city.hq ? "bg-gold-100/60" : "bg-white"}`}>
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-navy-950">
                  <span className="rounded bg-navy-950 px-1 py-0.5 font-mono text-[0.6rem] leading-none text-gold-400">{city.code}</span>
                  <span className="truncate">{city.city}</span>
                </p>
                <p className="truncate text-xs text-slate-500">
                  {city.country}
                  {parts ? ` · ${parts.offset}` : ""}
                </p>
                <p className="text-xs text-slate-500">{parts ? parts.date : " "}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="font-mono text-lg font-bold text-navy-950 tabular-nums">{parts ? parts.time : "--:--"}</p>
                {weather && city.weather ? (
                  <p className="text-xs text-slate-600" title={weather.text}>
                    <span aria-hidden="true">{weather.icon}</span> {city.weather.temperature}°C
                    <span className="sr-only"> {weather.text}</span>
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">Weather unavailable</p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
