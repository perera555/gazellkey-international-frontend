import "server-only";
import { apiGetBodyPublic } from "@/lib/api";

// Ads & banners staff add in the admin (backend: /api/banners). The API only
// returns published banners that are showing now (start / end dates).
export type Banner = {
  id: string;
  placement: "HOME_SLIDER" | "PAGE_STRIP" | "TOP_BAR" | "HOME_BACKGROUND";
  title: string;
  text: string | null;
  image: string | null;
  linkUrl: string | null;
  buttonText: string | null;
  sponsor: string | null; // paid ad: "Sponsored · <name>"
};

export async function getBanners(placement: Banner["placement"], pageSize = 10): Promise<Banner[]> {
  const result = await apiGetBodyPublic<{ data: Banner[] }>(`/api/banners?placement=${placement}&pageSize=${pageSize}`);
  return result.ok ? result.body.data : [];
}

// Our own pages open in the same tab, other websites (sponsors) in a new one
export function isExternal(url: string) {
  return /^https?:\/\//.test(url);
}
