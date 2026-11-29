// Shared by the world clock panel (My account) and the World time & weather
// page: weather words and pictures, climate groups and local time.

export type Climate = "HOT" | "WARM" | "MILD" | "COLD" | "RAINY" | "SNOWY";

// WMO weather codes (Open-Meteo) -> picture and words
export function describeWeather(code: number, isDay: boolean) {
  if (code == 0) return { icon: isDay ? "☀️" : "🌙", text: "Clear sky" };
  if (code == 1) return { icon: isDay ? "🌤️" : "🌙", text: "Mainly clear" };
  if (code == 2) return { icon: "⛅", text: "Partly cloudy" };
  if (code == 3) return { icon: "☁️", text: "Cloudy" };
  if (code == 45 || code == 48) return { icon: "🌫️", text: "Fog" };
  if (code >= 51 && code <= 57) return { icon: "🌦️", text: "Drizzle" };
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { icon: "🌧️", text: "Rain" };
  if ((code >= 71 && code <= 77) || code == 85 || code == 86) return { icon: "❄️", text: "Snow" };
  if (code >= 95) return { icon: "⛈️", text: "Thunderstorm" };
  return { icon: "🌡️", text: "" };
}

// Rain and snow first, otherwise by temperature
export function climateOf(temperature: number, code: number): Climate {
  if ((code >= 71 && code <= 77) || code == 85 || code == 86) return "SNOWY";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return "RAINY";
  if (temperature >= 30) return "HOT";
  if (temperature >= 22) return "WARM";
  if (temperature >= 12) return "MILD";
  return "COLD";
}

export const CLIMATES: Record<Climate, { label: string; icon: string; dot: string; chip: string; card: string }> = {
  HOT: { label: "Hot", icon: "🔥", dot: "#f05a28", chip: "bg-orange-100 text-orange-800 ring-orange-200", card: "from-orange-500 via-red-500 to-rose-700" },
  WARM: { label: "Warm", icon: "☀️", dot: "#f2b234", chip: "bg-amber-100 text-amber-800 ring-amber-200", card: "from-amber-400 via-orange-400 to-orange-600" },
  MILD: { label: "Mild", icon: "🍃", dot: "#3fbf7f", chip: "bg-emerald-100 text-emerald-800 ring-emerald-200", card: "from-emerald-400 via-teal-500 to-teal-700" },
  COLD: { label: "Cold", icon: "🧊", dot: "#5aa9f0", chip: "bg-sky-100 text-sky-800 ring-sky-200", card: "from-sky-400 via-blue-500 to-indigo-700" },
  RAINY: { label: "Rainy", icon: "☔", dot: "#7c6cf0", chip: "bg-indigo-100 text-indigo-800 ring-indigo-200", card: "from-slate-500 via-indigo-600 to-navy-950" },
  SNOWY: { label: "Snowy", icon: "❄️", dot: "#cfe3ff", chip: "bg-slate-100 text-slate-700 ring-slate-200", card: "from-slate-200 via-sky-300 to-slate-500" },
};

// "GMT+5:30" -> 330 minutes
function offsetMinutes(offset: string) {
  const match = /GMT([+-])(\d{1,2})(?::(\d{2}))?/.exec(offset);
  if (!match) return 0;
  const minutes = Number(match[2]) * 60 + Number(match[3] ?? 0);
  return match[1] == "-" ? -minutes : minutes;
}

export function partsIn(timeZone: string, now: Date) {
  const time = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
  const seconds = new Intl.DateTimeFormat("en-GB", { timeZone, second: "2-digit" }).format(now).padStart(2, "0");
  const date = new Intl.DateTimeFormat("en-GB", { timeZone, weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(now);
  const offset =
    new Intl.DateTimeFormat("en-GB", { timeZone, timeZoneName: "shortOffset" }).formatToParts(now).find((part) => part.type == "timeZoneName")
      ?.value ?? "GMT";
  const hour = Number(new Intl.DateTimeFormat("en-GB", { timeZone, hour: "numeric", hour12: false }).format(now));
  return { time, seconds, date, offset, offsetMinutes: offsetMinutes(offset), isDayHour: hour >= 6 && hour < 18 };
}

// 90 -> "1h 30m ahead", -330 -> "5h 30m behind"
export function differenceText(minutes: number, from: string) {
  if (minutes == 0) return `Same time as ${from}`;
  const hours = Math.floor(Math.abs(minutes) / 60);
  const rest = Math.abs(minutes) % 60;
  return `${hours ? `${hours}h` : ""}${hours && rest ? " " : ""}${rest ? `${rest}m` : ""} ${minutes > 0 ? "ahead of" : "behind"} ${from}`;
}
