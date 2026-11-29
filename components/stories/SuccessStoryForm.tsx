"use client";

import { upload } from "@vercel/blob/client";
import { ChangeEvent, FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { shrinkImage } from "@/lib/shrink-image";
import { MAX_STORY_PHOTOS, MAX_VIDEO_MB, STORY_COUNTRIES, VISA_TYPES } from "@/lib/success-stories";

// Customer: share your visa success story - your words, up to 5 photos and a
// short video (uploaded from the phone, or a YouTube / Facebook link).
// Our team checks it before it appears on the website.
export default function SuccessStoryForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<{ file: File; preview: string }[]>([]);
  const [videoMode, setVideoMode] = useState<"upload" | "link" | "none">("upload");
  const [video, setVideo] = useState<File | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function choosePhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = [...(event.target.files ?? [])].filter((file) => file.type.startsWith("image/") || /\.(heic|heif)$/i.test(file.name));
    event.target.value = "";
    const room = MAX_STORY_PHOTOS - photos.length;
    if (files.length > room) toast.error(`Up to ${MAX_STORY_PHOTOS} photos - the first ${Math.max(room, 0)} were taken.`);
    setPhotos((current) => [...current, ...files.slice(0, Math.max(room, 0)).map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  }

  function chooseVideo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (file && file.size > MAX_VIDEO_MB * 1024 * 1024) {
      toast.error(`The video is larger than ${MAX_VIDEO_MB} MB. Please send a shorter video (about 1-2 minutes), or upload it to YouTube and paste the link.`);
      return;
    }
    setVideo(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = new FormData(event.currentTarget);
    if (form.get("consent") != "on") {
      setError("Please tick the box to let us show your story on our website.");
      return;
    }
    try {
      const body = new FormData();
      for (const name of ["name", "country", "visaType", "visaYear", "jobTitle", "story"]) {
        const value = String(form.get(name) ?? "").trim();
        if (value) body.append(name, value);
      }
      body.append("consent", "true");
      if (videoMode == "link") {
        const link = String(form.get("videoUrl") ?? "").trim();
        if (link) body.append("videoUrl", link);
      }

      // 1. the video goes straight to our media storage (it is too big for a normal form)
      if (videoMode == "upload" && video) {
        setProgress("Uploading video... 0%");
        const extension = video.name.split(".").pop()?.toLowerCase() || "mp4";
        const blob = await upload(`success-videos/story.${extension}`, video, {
          access: "public",
          handleUploadUrl: "/api/success-stories/video-upload",
          contentType: video.type || "video/mp4",
          onUploadProgress: ({ percentage }) => setProgress(`Uploading video... ${Math.round(percentage)}%`),
        });
        body.append("videoFile", blob.url);
      }

      // 2. photos, made smaller first
      setProgress("Uploading photos...");
      for (const photo of photos) {
        const small = await shrinkImage(photo.file, 1280, 700 * 1024);
        if (small == null) {
          throw new Error(`"${photo.file.name}" cannot be read. Please save it as JPG and try again.`);
        }
        body.append("photos", small);
      }

      setProgress("Sending your story...");
      const response = await fetch("/api/success-stories", { method: "POST", body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error((data.message ?? "Could not send your story.").replace(/^\w+: /, ""));
      }
      setSent(true);
      toast.success("Thank you! Your story will appear after our team checks it.");
      router.refresh();
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "Something went wrong. Please try again.");
    } finally {
      setProgress(null);
    }
  }

  if (sent) {
    return (
      <div className="card px-6 py-12 text-center">
        <p className="text-4xl" aria-hidden="true">🎉</p>
        <h2 className="heading-display mt-3 text-2xl">Thank you for sharing your story!</h2>
        <p className="mx-auto mt-2 max-w-md text-slate-600">Our team will check it and publish it on our Success stories page soon. You can see it in the list below.</p>
        <button type="button" onClick={() => { setSent(false); setPhotos([]); setVideo(null); }} className="btn-outline mt-6">
          Share another story
        </button>
      </div>
    );
  }

  const busy = progress != null;

  return (
    <form onSubmit={submit} className="card space-y-5 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">Your name as shown *</label>
          <input id="name" name="name" required minLength={2} maxLength={80} defaultValue={defaultName} className="input" />
        </div>
        <div>
          <label htmlFor="country" className="label">Which country? *</label>
          <input id="country" name="country" list="story-countries" required minLength={2} maxLength={80} className="input" placeholder="Pick or type, e.g. United Arab Emirates" />
          <datalist id="story-countries">
            {STORY_COUNTRIES.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
        <div>
          <label htmlFor="visaType" className="label">Type of visa</label>
          <select id="visaType" name="visaType" defaultValue="Work visa" className="input">
            {VISA_TYPES.map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
            <option value="">Other / prefer not to say</option>
          </select>
        </div>
        <div>
          <label htmlFor="visaYear" className="label">Year you got the visa</label>
          <select id="visaYear" name="visaYear" defaultValue={String(new Date().getFullYear())} className="input">
            {Array.from({ length: 12 }, (_, index) => String(new Date().getFullYear() - index)).map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
            <option value="">Not sure</option>
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="jobTitle" className="label">Your job / course (optional)</label>
          <input id="jobTitle" name="jobTitle" maxLength={120} className="input" placeholder="e.g. Hotel housekeeping, Nursing degree" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="story" className="label">Your story *</label>
          <textarea id="story" name="story" required minLength={20} maxLength={3000} rows={6} className="input" placeholder="How did Gazellekey help you get your visa? What was the best part?" />
        </div>
      </div>

      <div>
        <span className="label">Photos (optional, up to {MAX_STORY_PHOTOS})</span>
        <div className="flex flex-wrap gap-3">
          {photos.map((photo, index) => (
            <div key={photo.preview} className="relative h-20 w-20 overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.preview} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setPhotos((current) => current.filter((_, at) => at != index))} className="absolute top-1 right-1 rounded-full bg-navy-950/75 px-1.5 text-xs text-white" aria-label="Remove photo">
                ✕
              </button>
            </div>
          ))}
          {photos.length < MAX_STORY_PHOTOS ? (
            <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-slate-300 text-2xl text-slate-400 hover:border-gold-500">
              +
              <input type="file" accept="image/*" multiple onChange={choosePhotos} className="sr-only" />
            </label>
          ) : null}
        </div>
      </div>

      <div>
        <span className="label">Short video (optional)</span>
        <div className="flex gap-1 rounded-xl bg-navy-50 p-1 text-xs font-semibold">
          {(["upload", "link", "none"] as const).map((mode) => (
            <button key={mode} type="button" onClick={() => setVideoMode(mode)} className={`flex-1 rounded-lg px-2 py-2 ${videoMode == mode ? "bg-navy-900 text-white" : "text-navy-800"}`}>
              {mode == "upload" ? "Upload a video" : mode == "link" ? "YouTube / Facebook link" : "No video"}
            </button>
          ))}
        </div>
        {videoMode == "upload" ? (
          <div className="mt-2">
            <input type="file" accept="video/*" onChange={chooseVideo} className="input file:mr-3 file:rounded-lg file:border-0 file:bg-navy-900 file:px-3 file:py-1 file:text-sm file:text-white" />
            <p className="mt-1 text-xs text-slate-500">
              {video ? `${video.name} (${(video.size / 1024 / 1024).toFixed(1)} MB)` : `A short video from your phone - up to ${MAX_VIDEO_MB} MB (about 1-2 minutes).`}
            </p>
          </div>
        ) : videoMode == "link" ? (
          <input name="videoUrl" type="url" maxLength={500} className="input mt-2" placeholder="https://youtu.be/..." />
        ) : null}
      </div>

      <label className="flex items-start gap-3 rounded-xl bg-gold-100/50 p-4 text-sm ring-1 ring-gold-400/50">
        <input name="consent" type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-navy-900" />
        <span>I agree that Gazellekey International may show my name, story, photos and video on its website and social media.</span>
      </label>

      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="btn-gold w-full">
        {progress ?? "Send my success story"}
      </button>
    </form>
  );
}
