// Visa success stories (backend: /api/success-stories)

export type SuccessStory = {
  id: string;
  name: string;
  country: string;
  jobTitle: string | null;
  story: string;
  photos: string[]; // ready for <img src>
  videoUrl: string | null; // YouTube / Facebook / ... link
  videoFile: string | null; // short video uploaded to our media store
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  publishedAt: string | null;
  createdAt: string;
};

export const MAX_STORY_PHOTOS = 5;
export const MAX_VIDEO_MB = 60;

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
