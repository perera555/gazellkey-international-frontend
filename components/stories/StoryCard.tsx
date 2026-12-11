"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { approvedLabel, SuccessStory, storyAnchor, youtubeEmbed } from "@/lib/success-stories";
import ExternalEmbed from "@/components/legal/ExternalEmbed";

function initials(name: string) {
  return name
    .replace(/^Sample\s*-\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

// One visa success story: photos, the story in their words, the video
// (uploaded or YouTube / Facebook link) and Share buttons.
export default function StoryCard({ story, siteUrl, compact = false }: { story: SuccessStory; siteUrl: string; compact?: boolean }) {
  const [photo, setPhoto] = useState(0);
  const anchor = storyAnchor(story.id);
  const link = `${siteUrl}/success-stories#${anchor}`;
  const shareText = `${story.name.replace(/^Sample\s*-\s*/i, "")} got a work visa for ${story.country} with Gazellekey International!`;
  const embed = youtubeEmbed(story.videoUrl);
  const text = compact && story.story.length > 220 ? `${story.story.slice(0, 220).trimEnd()}...` : story.story;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied - paste it anywhere to share.");
    } catch {
      toast.error("Could not copy. Long-press the address bar to copy the link.");
    }
  }

  return (
    <article id={anchor} className="card flex h-full scroll-mt-28 flex-col overflow-hidden">
      {story.videoFile ? (
        <video src={story.videoFile} controls preload="metadata" playsInline className="aspect-video w-full bg-black object-contain" poster={story.photos[0]} />
      ) : embed ? (
        <ExternalEmbed provider={/facebook/i.test(embed) ? "Facebook" : "YouTube"} openUrl={story.videoUrl} className="aspect-video w-full" dark>
          <iframe
            src={embed}
            title={`${story.name} - video`}
            className="aspect-video w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </ExternalEmbed>
      ) : story.photos.length > 0 ? (
        // the whole photo (heads are never cut off), on a blurred copy of itself
        <div className="relative aspect-4/3 w-full overflow-hidden bg-navy-950">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={story.photos[photo]} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-60 blur-xl" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={story.photos[photo]} alt={`${story.name} in ${story.country}`} loading="lazy" className="relative h-full w-full object-contain" />
        </div>
      ) : (
        <div className="grid aspect-4/3 w-full place-items-center bg-linear-to-br from-navy-800 to-navy-950">
          <span className="grid h-24 w-24 place-items-center rounded-full bg-gold-500 font-display text-3xl font-bold text-navy-950">{initials(story.name)}</span>
        </div>
      )}

      {/* photo thumbnails (and photos below a video) */}
      {story.photos.length > 1 || ((story.videoFile || embed) && story.photos.length > 0) ? (
        <div className="flex gap-2 overflow-x-auto px-4 pt-3">
          {story.photos.map((src, index) =>
            story.videoFile || embed ? (
              // under a video: open the photo full size
              <a key={src} href={src} target="_blank" rel="noreferrer" className="h-14 w-14 shrink-0 overflow-hidden rounded-lg" aria-label={`Open photo ${index + 1}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover" />
              </a>
            ) : (
              <button
                key={src}
                type="button"
                onClick={() => setPhoto(index)}
                className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg ring-2 ${index == photo ? "ring-gold-500" : "ring-transparent"}`}
                aria-label={`Show photo ${index + 1}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="h-full w-full object-cover object-top" />
              </button>
            ),
          )}
        </div>
      ) : null}

      <div className="flex flex-1 flex-col p-5">
        <p className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
          ✅ {approvedLabel(story.visaType)} · {story.country}
          {story.visaYear ? ` · ${story.visaYear}` : ""}
        </p>
        <blockquote className="mt-4 flex-1 text-slate-700">
          <span className="font-display text-4xl leading-none text-gold-500" aria-hidden="true">“</span>
          {text}
        </blockquote>
        <p className="mt-4 font-semibold text-navy-950">{story.name}</p>
        {story.jobTitle ? <p className="text-sm text-slate-500">{story.jobTitle}</p> : null}
        {story.videoUrl && !embed ? (
          <a href={story.videoUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex w-fit items-center gap-1 text-sm font-semibold text-navy-800 underline">
            ▶ Watch the video
          </a>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 text-xs font-semibold">
          <a href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${link}`)}`} target="_blank" rel="noreferrer" className="rounded-full bg-[#25D366] px-3 py-1.5 text-white hover:brightness-95">
            WhatsApp
          </a>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer" className="rounded-full bg-[#1877F2] px-3 py-1.5 text-white hover:brightness-95">
            Facebook
          </a>
          <button type="button" onClick={copyLink} className="rounded-full bg-navy-50 px-3 py-1.5 text-navy-900 hover:bg-navy-100">
            Copy link
          </button>
        </div>
      </div>
    </article>
  );
}
