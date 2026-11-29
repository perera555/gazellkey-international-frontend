import WorldClockView from "@/components/site/WorldClockView";
import { getWorldClockData } from "@/lib/world-clock";

// World map with the local time, date and weather of the countries we work
// with (My account overview)
export default async function WorldClock() {
  const data = await getWorldClockData();
  return (
    <WorldClockView
      data={data}
      title="World clock & weather"
      text="Local time, date and current weather where we work and where our customers travel."
    />
  );
}
