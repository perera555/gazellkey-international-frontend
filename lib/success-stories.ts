// Visa success stories (backend: /api/success-stories)

export type SuccessStory = {
  id: string;
  name: string;
  country: string;
  jobTitle: string | null;
  visaType: string | null; // Work visa, Student visa ...
  visaYear: number | null;
  story: string;
  photos: string[]; // ready for <img src>
  videoUrl: string | null; // YouTube / Facebook / ... link
  videoFile: string | null; // short video uploaded to our media store
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string | null;
  createdAt: string;
  featured?: boolean; // a well-known personality
  knownAs?: string | null; // e.g. National cricketer
  quote?: string | null;
};

export const MAX_STORY_PHOTOS = 5;
export const MAX_VIDEO_MB = 60;

// Suggestions in the story form (people can also type their own)
export const VISA_TYPES = [
  "Work visa",
  "Visit / tourist visa",
  "Student visa",
  "Business visa",
  "Family / dependent visa",
  "Permanent residence",
  "Transit visa",
];

export const STORY_COUNTRIES = [
  "United Arab Emirates",
  "Qatar",
  "Saudi Arabia",
  "Kuwait",
  "Oman",
  "Bahrain",
  "Israel",
  "Jordan",
  "Maldives",
  "Singapore",
  "Malaysia",
  "Japan",
  "South Korea",
  "Cambodia",
  "Thailand",
  "Australia",
  "New Zealand",
  "United Kingdom",
  "Italy",
  "Cyprus",
  "Poland",
  "Romania",
  "Canada",
  "United States",
];

// "Work visa approved" / "Visa approved"
export function approvedLabel(visaType: string | null) {
  return visaType ? `${visaType} approved` : "Visa approved";
}

// "https://youtu.be/abc" / "https://www.youtube.com/watch?v=abc" / Shorts
// -> "https://www.youtube-nocookie.com/embed/abc"; other links -> null
export function youtubeEmbed(url: string | null) {
  if (!url) return null;
  const match =
    /youtu\.be\/([\w-]{6,})/.exec(url) ??
    /youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)([\w-]{6,})/.exec(url);
  return match ? `https://www.youtube-nocookie.com/embed/${match[1]}` : null;
}

export function storyAnchor(id: string) {
  return `story-${id.slice(0, 8)}`;
}
