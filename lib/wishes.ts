import "server-only";
import { apiGet } from "@/lib/api";

// Festival wishes staff add in the admin (Website > Wishes; backend
// /api/wishes). The API returns only today's wishes (Sri Lanka date).
export type Wish = {
  id: string;
  kind: "NEW_YEAR" | "POYA" | "TAMIL" | "WORLD" | "OTHER";
  title: string;
  message: string | null;
  titleSi: string | null;
  titleTa: string | null;
  image: string | null;
};

// Not from the saved copy: a wish staff hide must be gone on the next visit
export async function getTodaysWishes(): Promise<Wish[]> {
  const result = await apiGet<Wish[]>("/api/wishes?pageSize=5");
  return result.ok ? result.data : [];
}
