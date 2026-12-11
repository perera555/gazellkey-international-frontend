"use client";

import { useMemo, useState } from "react";
import { DIVISIONS } from "@/lib/divisions";
import { Branch, countryFlag, digits, directionsUrl, embedMapUrl, HOME_COUNTRY, isHomeCountry } from "@/lib/branches";
import ExternalEmbed from "@/components/legal/ExternalEmbed";

export type BranchWords = {
  all: string;
  sriLanka: string;
  world: string;
  search: string;
  noMatch: string;
  headOffice: string;
  branch: string;
  partner: string;
  call: string;
  whatsapp: string;
  email: string;
  directions: string;
  showMap: string;
  onMap: string;
  hours: string;
  manager: string;
  services: string;
  allServices: string;
  offices: string;
};

type Tab = "ALL" | "HOME" | "WORLD";

// The Branches page: tabs (all / Sri Lanka / around the world), a search box,
// office cards grouped by country, and a map that follows the chosen office.
export default function BranchExplorer({
  branches,
  words: w,
  divisionNames,
}: {
  branches: Branch[];
  words: BranchWords;
  divisionNames: Record<string, string>;
}) {
  const [tab, setTab] = useState<Tab>("ALL");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(branches[0]?.id ?? "");

  const homeCount = branches.filter(isHomeCountry).length;
  const worldCount = branches.length - homeCount;

  // Sri Lanka first, then the other countries A-Z
  const groups = useMemo(() => {
    const words = query.trim().toLowerCase();
    const shown = branches.filter((branch) => {
      if (tab == "HOME" && !isHomeCountry(branch)) return false;
      if (tab == "WORLD" && isHomeCountry(branch)) return false;
      if (!words) return true;
      return [branch.name, branch.city, branch.country, branch.address ?? ""].some((value) => value.toLowerCase().includes(words));
    });
    const byCountry = new Map<string, Branch[]>();
    for (const branch of shown) {
      const key = isHomeCountry(branch) ? HOME_COUNTRY : branch.country.trim();
      byCountry.set(key, [...(byCountry.get(key) ?? []), branch]);
    }
    return [...byCountry.entries()]
      .sort(([a], [b]) => (a == HOME_COUNTRY ? -1 : b == HOME_COUNTRY ? 1 : a.localeCompare(b)))
      .map(([country, list]) => ({ country, branches: list }));
  }, [branches, tab, query]);

  const visible = groups.flatMap((group) => group.branches);
  const selected = visible.find((branch) => branch.id == selectedId) ?? visible[0];

  const typeLabel = (type: Branch["type"]) => (type == "HEAD_OFFICE" ? w.headOffice : type == "PARTNER" ? w.partner : w.branch);
  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "ALL", label: w.all, count: branches.length },
    { key: "HOME", label: `${countryFlag(HOME_COUNTRY)} ${w.sriLanka}`, count: homeCount },
    { key: "WORLD", label: `🌍 ${w.world}`, count: worldCount },
  ];

  return (
    <div>
      {/* tabs + search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist">
          {tabs.map((each) => (
            <button
              key={each.key}
              type="button"
              role="tab"
              aria-selected={tab == each.key}
              onClick={() => setTab(each.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab == each.key ? "bg-navy-900 text-gold-400 shadow-md" : "bg-white text-navy-900 ring-1 ring-navy-100 hover:ring-gold-500"
              }`}
            >
              {each.label} <span className="ml-1 opacity-70">({each.count})</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={w.search}
          className="input w-full sm:w-72"
          aria-label={w.search}
        />
      </div>

      {visible.length == 0 ? (
        <p className="card mt-8 px-6 py-12 text-center text-slate-600">{w.noMatch}</p>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_minmax(320px,420px)]">
          {/* office cards by country */}
          <div className="space-y-10">
            {groups.map((group) => (
              <section key={group.country}>
                <h2 className="heading-display flex items-center gap-3 text-2xl">
                  <span className="text-3xl" aria-hidden="true">{countryFlag(group.country)}</span>
                  {group.country == HOME_COUNTRY ? w.sriLanka : group.country}
                  <span className="text-sm font-normal text-slate-500">
                    {group.branches.length} {w.offices}
                  </span>
                </h2>
                <ul className="mt-5 grid gap-5 md:grid-cols-2">
                  {group.branches.map((branch) => {
                    const isSelected = selected?.id == branch.id;
                    const isHead = branch.type == "HEAD_OFFICE";
                    return (
                      <li
                        key={branch.id}
                        className={`card-3d flex flex-col overflow-hidden transition ${isSelected ? "ring-2 ring-gold-500" : ""} ${isHead ? "md:col-span-2" : ""}`}
                      >
                        {/* photo, or navy & gold with the flag */}
                        <div className={`relative ${isHead ? "h-48 sm:h-56" : "h-36"} bg-linear-to-br from-navy-900 via-navy-800 to-navy-700`}>
                          {branch.photo ? (
                            // uploaded or linked photo, so a plain <img>
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={branch.photo} alt={branch.name} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                          ) : (
                            <div className="grid-floor opacity-50" aria-hidden="true" />
                          )}
                          <div className="absolute inset-0 bg-linear-to-t from-navy-950/85 via-navy-950/20 to-transparent" />
                          <span
                            className={`absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase ${
                              isHead ? "bg-gold-500 text-navy-950" : "bg-white/90 text-navy-900"
                            }`}
                          >
                            {isHead ? "★ " : ""}
                            {typeLabel(branch.type)}
                          </span>
                          <div className="absolute right-4 bottom-3 left-4 text-white">
                            <p className="text-sm text-gold-400">
                              {countryFlag(branch.country)} {branch.city}, {branch.country}
                            </p>
                            <h3 className="text-xl font-bold">{branch.name}</h3>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col gap-3 p-5 text-sm text-slate-700">
                          {branch.description ? <p>{branch.description}</p> : null}
                          <dl className="space-y-2">
                            {branch.address ? <Row icon="📍" text={branch.address} /> : null}
                            {branch.openingHours ? <Row icon="🕘" label={w.hours} text={branch.openingHours} /> : null}
                            {branch.managerName ? <Row icon="👤" label={w.manager} text={branch.managerName} /> : null}
                          </dl>

                          <div className="flex flex-wrap gap-1.5" aria-label={w.services}>
                            {branch.divisions.length == 0 ? (
                              <span className="rounded-full bg-gold-100 px-2.5 py-1 text-xs font-medium text-navy-900">{w.allServices}</span>
                            ) : (
                              branch.divisions.map((division) => (
                                <span
                                  key={division}
                                  className="rounded-full px-2.5 py-1 text-xs font-medium text-white"
                                  style={{ backgroundColor: DIVISIONS[division]?.color ?? "#0b1530" }}
                                >
                                  {divisionNames[division] ?? DIVISIONS[division]?.short ?? division}
                                </span>
                              ))
                            )}
                          </div>

                          <div className="mt-auto flex flex-wrap gap-2 pt-2">
                            {branch.phone ? (
                              <a href={`tel:${digits(branch.phone)}`} className="btn-navy btn-sm">
                                📞 {w.call}
                              </a>
                            ) : null}
                            {branch.whatsapp ? (
                              <a
                                href={`https://wa.me/${digits(branch.whatsapp).replace("+", "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm bg-[#25D366] text-white hover:brightness-95"
                              >
                                💬 {w.whatsapp}
                              </a>
                            ) : null}
                            {branch.email ? (
                              <a href={`mailto:${branch.email}`} className="btn-outline btn-sm">
                                ✉️ {w.email}
                              </a>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedId(branch.id);
                                if (window.innerWidth < 1024) document.getElementById("branch-map")?.scrollIntoView({ behavior: "smooth" });
                              }}
                              className={`btn-sm ${isSelected ? "btn-gold" : "btn border border-gold-500/70 bg-white text-navy-900 hover:bg-gold-100"}`}
                              aria-pressed={isSelected}
                            >
                              🗺️ {isSelected ? w.onMap : w.showMap}
                            </button>
                          </div>
                          {branch.phone ? <p className="font-mono text-xs text-slate-500">{branch.phone}{branch.email ? ` · ${branch.email}` : ""}</p> : null}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>

          {/* map of the chosen office: stays beside the list on big screens */}
          {selected ? (
            <aside id="branch-map" className="scroll-mt-32 lg:sticky lg:top-32 lg:self-start">
              <div className="card-3d overflow-hidden">
                <div className="flex items-start justify-between gap-3 px-5 py-4">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-gold-600 uppercase">
                      {countryFlag(selected.country)} {typeLabel(selected.type)}
                    </p>
                    <h2 className="font-semibold text-navy-950">{selected.name}</h2>
                    <p className="mt-0.5 text-sm text-slate-600">{[selected.address, selected.city, selected.country].filter(Boolean).join(", ")}</p>
                  </div>
                </div>
                <ExternalEmbed provider="Google Maps" openUrl={directionsUrl(selected)} className="h-80 lg:h-[26rem]">
                  <iframe
                    key={selected.id}
                    title={selected.name}
                    src={embedMapUrl(selected)}
                    className="block h-80 w-full border-0 lg:h-[26rem]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </ExternalEmbed>
                <div className="flex flex-wrap gap-2 px-5 py-4">
                  <a href={directionsUrl(selected)} target="_blank" rel="noopener noreferrer" className="btn-gold btn-sm">
                    {w.directions} ↗
                  </a>
                  {selected.phone ? (
                    <a href={`tel:${digits(selected.phone)}`} className="btn-outline btn-sm">
                      📞 {selected.phone}
                    </a>
                  ) : null}
                </div>
              </div>
            </aside>
          ) : null}
        </div>
      )}
    </div>
  );
}

function Row({ icon, label, text }: { icon: string; label?: string; text: string }) {
  return (
    <div className="flex gap-2">
      <dt className="shrink-0" aria-hidden="true">{icon}</dt>
      <dd>
        {label ? <span className="font-medium text-navy-900">{label}: </span> : null}
        {text}
      </dd>
    </div>
  );
}
