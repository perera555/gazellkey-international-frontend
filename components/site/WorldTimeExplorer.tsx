"use client";

import { useEffect, useMemo, useState } from "react";
import { Climate, CLIMATES, climateOf, describeWeather, differenceText, partsIn } from "@/lib/weather-format";
import type { WorldClockData } from "@/lib/world-clock";

type Filter = Climate | "ALL";

// World time & weather page: live clocks, a climate map and a card per city.
// Times tick in the visitor's browser; weather comes from the server (15 min).
export default function WorldTimeExplorer({ data }: { data: WorldClockData }) {
  const [now, setNow] = useState<Date | null>(null);
  const [filter, setFilter] = useState<Filter>("ALL");
  const [visitorZone, setVisitorZone] = useState<string | null>(null);

  useEffect(() => {
    setNow(new Date());
    setVisitorZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const cities = useMemo(
    () =>
      data.cities.map((city) => ({
        ...city,
        climate: city.weather ? climateOf(city.weather.temperature, city.weather.code) : null,
      })),
    [data.cities],
  );
  const hq = cities.find((city) => city.hq) ?? cities[0];
  const withWeather = cities.filter((city) => city.weather);
  const hottest = withWeather.reduce<(typeof cities)[number] | null>((best, city) => (best == null || city.weather!.temperature > best.weather!.temperature ? city : best), null);
  const coldest = withWeather.reduce<(typeof cities)[number] | null>((best, city) => (best == null || city.weather!.temperature < best.weather!.temperature ? city : best), null);
  const raining = cities.filter((city) => city.climate == "RAINY" || city.climate == "SNOWY");
  const counts = cities.reduce<Partial<Record<Climate, number>>>((all, city) => {
    if (city.climate) all[city.climate] = (all[city.climate] ?? 0) + 1;
    return all;
  }, {});
  const shown = (climate: Climate | null) => filter == "ALL" || climate == filter;

  const hqParts = now ? partsIn(hq.timeZone, now) : null;
  const visitorParts = now && visitorZone ? partsIn(visitorZone, now) : null;
  const hqWeather = hq.weather ? describeWeather(hq.weather.code, hq.weather.isDay) : null;

  return (
    <div className="space-y-10">
      {/* head office and visitor clocks */}
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-navy-800 via-navy-900 to-navy-950 p-6 text-white shadow-[0_30px_60px_-30px_rgba(6,11,26,0.9)] sm:p-8">
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold-400/15 blur-2xl" aria-hidden="true" />
          <p className="text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Head office · {hq.city}, {hq.country}</p>
          <p className="mt-3 font-mono text-6xl font-bold tabular-nums sm:text-7xl">
            {hqParts ? hqParts.time : "--:--"}
            <span className="ml-2 text-2xl text-white/50">{hqParts ? hqParts.seconds : "--"}</span>
          </p>
          <p className="mt-2 text-white/75">{hqParts ? `${hqParts.date} · ${hqParts.offset}` : " "}</p>
          {hq.weather && hqWeather ? (
            <p className="mt-5 flex flex-wrap items-center gap-3 text-lg">
              <span className="text-4xl" aria-hidden="true">{hqWeather.icon}</span>
              <span className="text-3xl font-semibold">{hq.weather.temperature}°C</span>
              <span className="text-white/75">{hqWeather.text}</span>
              {hq.climate ? (
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${CLIMATES[hq.climate].chip}`}>
                  {CLIMATES[hq.climate].icon} {CLIMATES[hq.climate].label}
                </span>
              ) : null}
            </p>
          ) : null}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          <div className="card p-6">
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Your time</p>
            <p className="mt-2 font-mono text-4xl font-bold text-navy-950 tabular-nums">{visitorParts ? visitorParts.time : "--:--"}</p>
            <p className="mt-1 text-sm text-slate-600">{visitorParts ? `${visitorParts.date} · ${visitorZone?.replace(/_/g, " ")}` : " "}</p>
            {visitorParts && hqParts ? (
              <p className="mt-3 text-sm font-medium text-navy-800">
                {hqParts.offsetMinutes == visitorParts.offsetMinutes
                  ? `Same time as our ${hq.city} office`
                  : `Our ${hq.city} office is ${differenceText(hqParts.offsetMinutes - visitorParts.offsetMinutes, "you")}`}
              </p>
            ) : null}
          </div>
          <div className="card grid grid-cols-3 gap-2 p-4 text-center">
            <Highlight label="Hottest now" city={hottest?.city} value={hottest?.weather ? `${hottest.weather.temperature}°C` : "-"} icon="🔥" />
            <Highlight label="Coldest now" city={coldest?.city} value={coldest?.weather ? `${coldest.weather.temperature}°C` : "-"} icon="🧊" />
            <Highlight label="Rain or snow" city={raining.length ? raining.map((city) => city.city).slice(0, 2).join(", ") : "Nowhere"} value={`${raining.length}`} icon="☔" />
          </div>
        </div>
      </div>

      {/* climate map */}
      <section aria-labelledby="climate-map" className="overflow-hidden rounded-3xl bg-navy-950 shadow-[0_30px_60px_-30px_rgba(6,11,26,0.9)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6">
          <h2 id="climate-map" className="font-display text-2xl text-white">Climate map</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show cities by climate">
            <FilterChip active={filter == "ALL"} onClick={() => setFilter("ALL")} label={`All · ${cities.length}`} />
            {(Object.keys(CLIMATES) as Climate[])
              .filter((climate) => counts[climate])
              .map((climate) => (
                <FilterChip
                  key={climate}
                  active={filter == climate}
                  onClick={() => setFilter(filter == climate ? "ALL" : climate)}
                  label={`${CLIMATES[climate].icon} ${CLIMATES[climate].label} · ${counts[climate]}`}
                  dot={CLIMATES[climate].dot}
                />
              ))}
          </div>
        </div>
        <svg viewBox={`0 0 ${data.width} ${data.height}`} className="mt-2 h-auto w-full" role="img" aria-label="World map coloured by the current climate of each city">
          <defs>
            <radialGradient id="glow">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={data.land} fill="#1b2a4d" />
          <path d={data.borders} fill="none" stroke="#0b1530" strokeWidth={0.6} />
          {cities.map((city) => {
            const colour = city.climate ? CLIMATES[city.climate].dot : "#d4a64a";
            const dimmed = !shown(city.climate);
            return (
              <g key={city.city} opacity={dimmed ? 0.18 : 1} className="transition-opacity duration-300">
                <title>{`${city.city}: ${city.weather ? `${city.weather.temperature}°C, ${describeWeather(city.weather.code, city.weather.isDay).text}` : "weather unavailable"}`}</title>
                <circle cx={city.x} cy={city.y} r={16} fill="url(#glow)" />
                <circle cx={city.x} cy={city.y} r={city.hq ? 7 : 5} fill={colour} stroke="#0b1530" strokeWidth={1.5} />
                {city.hq ? <circle cx={city.x} cy={city.y} r={12} fill="none" stroke={colour} strokeWidth={1.5} className="animate-ping origin-center [transform-box:fill-box]" /> : null}
                {city.label ? (
                  <text
                    x={city.x + city.label.dx}
                    y={city.y + city.label.dy}
                    textAnchor={city.label.anchor}
                    className="hidden fill-white text-[13px] font-semibold sm:block"
                  >
                    {city.city}
                    {city.weather ? ` ${city.weather.temperature}°` : ""}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </section>

      {/* city cards */}
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {cities.map((city) => {
          if (!shown(city.climate)) return null;
          const parts = now ? partsIn(city.timeZone, now) : null;
          const weather = city.weather ? describeWeather(city.weather.code, city.weather.isDay) : null;
          const style = city.climate ? CLIMATES[city.climate] : null;
          return (
            <li
              key={city.city}
              className={`relative overflow-hidden rounded-3xl bg-linear-to-br p-5 text-white shadow-[0_24px_48px_-28px_rgba(6,11,26,0.9)] ${style ? style.card : "from-navy-700 to-navy-950"}`}
            >
              <div className="pointer-events-none absolute -right-6 -bottom-8 text-[8rem] leading-none opacity-20 select-none" aria-hidden="true">
                {weather?.icon ?? "🕒"}
              </div>
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <span className="rounded bg-black/25 px-1.5 py-0.5 font-mono text-[0.65rem]">{city.code}</span>
                    {city.hq ? <span className="rounded bg-gold-400 px-1.5 py-0.5 text-[0.6rem] font-bold text-navy-950 uppercase">Head office</span> : null}
                  </p>
                  <h3 className="mt-2 truncate font-display text-2xl font-semibold">{city.city}</h3>
                  <p className="truncate text-sm text-white/80">{city.country}</p>
                </div>
                {style ? (
                  <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                    {style.icon} {style.label}
                  </span>
                ) : null}
              </div>

              <div className="relative mt-5 flex items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-4xl font-bold tabular-nums">
                    {parts ? parts.time : "--:--"}
                    <span className="ml-1 text-base text-white/60">{parts ? parts.seconds : ""}</span>
                  </p>
                  <p className="text-sm text-white/85">{parts ? parts.date : " "}</p>
                  <p className="text-xs text-white/70">
                    {parts && hqParts ? (city.hq ? parts.offset : `${parts.offset} · ${differenceText(parts.offsetMinutes - hqParts.offsetMinutes, hq.city)}`) : " "}
                  </p>
                </div>
                {city.weather && weather ? (
                  <div className="text-right">
                    <p className="text-4xl font-bold">{city.weather.temperature}°</p>
                    <p className="text-sm text-white/85">{weather.text}</p>
                  </div>
                ) : (
                  <p className="text-sm text-white/70">Weather unavailable</p>
                )}
              </div>

              {city.weather ? (
                <dl className="relative mt-4 grid grid-cols-5 gap-1 rounded-2xl bg-black/20 p-2 text-center text-[0.7rem] backdrop-blur">
                  <Detail label="Feels" value={`${city.weather.feelsLike}°`} />
                  <Detail label="High/Low" value={city.weather.high != null && city.weather.low != null ? `${city.weather.high}°/${city.weather.low}°` : "-"} />
                  <Detail label="Rain" value={city.weather.rainChance != null ? `${city.weather.rainChance}%` : "-"} />
                  <Detail label="Humidity" value={`${city.weather.humidity}%`} />
                  <Detail label="Wind" value={`${city.weather.wind} km/h`} />
                </dl>
              ) : null}
            </li>
          );
        })}
      </ul>
      <p className="text-center text-xs text-slate-500">Weather from Open-Meteo, updated every 15 minutes. Times follow each city&apos;s own clock, including summer time.</p>
    </div>
  );
}

function Highlight({ label, city, value, icon }: { label: string; city?: string; value: string; icon: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xl" aria-hidden="true">{icon}</p>
      <p className="text-[0.65rem] font-semibold tracking-wide text-slate-500 uppercase">{label}</p>
      <p className="text-lg font-bold text-navy-950">{value}</p>
      <p className="truncate text-xs text-slate-600">{city ?? "-"}</p>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-white/65">{label}</dt>
      <dd className="truncate font-semibold">{value}</dd>
    </div>
  );
}

function FilterChip({ label, active, onClick, dot }: { label: string; active: boolean; onClick: () => void; dot?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
        active ? "bg-gold-500 text-navy-950" : "bg-white/10 text-white/85 hover:bg-white/20"
      }`}
    >
      {dot ? <span className="h-2 w-2 rounded-full" style={{ background: dot }} aria-hidden="true" /> : null}
      {label}
    </button>
  );
}
