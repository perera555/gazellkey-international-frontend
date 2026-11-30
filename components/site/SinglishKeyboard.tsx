"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Lang } from "@/lib/i18n";
import { singlishToSinhala } from "@/lib/singlish";

const STORAGE_KEY = "gk-singlish"; // "on" / "off" - the visitor's own choice

// Boxes where Singlish typing applies (not email, password, phone, numbers, links)
function isTextBox(element: EventTarget | null): element is HTMLInputElement | HTMLTextAreaElement {
  if (element instanceof HTMLTextAreaElement) return !element.readOnly;
  return element instanceof HTMLInputElement && ["text", "search", ""].includes(element.type) && !element.readOnly && element.dataset.noSinglish == undefined;
}

// Puts text into a box so React forms notice the change (as if typed)
function replaceRange(box: HTMLInputElement | HTMLTextAreaElement, text: string, start: number, end: number) {
  box.setRangeText(text, start, end, "end");
  box.dispatchEvent(new Event("input", { bubbles: true }));
}

// Singlish keyboard: type Sinhala with English letters in any text box on the
// site (enquiries, job applications, messages ...). A small switch at the
// bottom left turns it on and off; it is on by itself when the site is in Sinhala.
// The word being typed is kept in English letters and shown in Sinhala as you
// type; space, Enter or punctuation finish the word.
export default function SinglishKeyboard({ lang }: { lang: Lang }) {
  const [on, setOn] = useState(false);

  // on by default in Sinhala; the visitor's own choice wins
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {}
    setOn(saved ? saved == "on" : lang == "si");
  }, [lang]);

  useEffect(() => {
    if (!on) return;
    // the English letters of the word being typed, per text box
    const words = new WeakMap<HTMLElement, { start: number; end: number; typed: string }>();

    function onKeyDown(event: KeyboardEvent) {
      const box = event.target;
      if (!isTextBox(box) || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
      const caret = box.selectionStart ?? 0;
      const word = words.get(box);
      const inWord = word != undefined && caret == word.end && box.selectionEnd == caret;

      if (/^[a-zA-Z]$/.test(event.key)) {
        event.preventDefault();
        const typed = (inWord ? word.typed : "") + event.key;
        const start = inWord ? word.start : caret;
        const end = inWord ? word.end : box.selectionEnd ?? caret;
        const sinhala = singlishToSinhala(typed);
        replaceRange(box, sinhala, start, end);
        words.set(box, { start, end: start + sinhala.length, typed });
        return;
      }
      if (event.key == "Backspace" && inWord) {
        event.preventDefault();
        const typed = word.typed.slice(0, -1);
        const sinhala = singlishToSinhala(typed);
        replaceRange(box, sinhala, word.start, word.end);
        if (typed == "") words.delete(box);
        else words.set(box, { start: word.start, end: word.start + sinhala.length, typed });
        return;
      }
      words.delete(box); // space, Enter, arrows, punctuation: the word is finished
    }
    function forget(event: Event) {
      if (event.target instanceof HTMLElement) words.delete(event.target);
    }
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("mousedown", forget, true);
    document.addEventListener("focusin", forget, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("mousedown", forget, true);
      document.removeEventListener("focusin", forget, true);
    };
  }, [on]);

  function toggle() {
    const next = !on;
    setOn(next);
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {}
    toast(next ? "සිංහල typing ON - type in English letters: amma → අම්ම, ayuboowan → අයුබෝවන්, laxkaawa → ලංකාව" : "Sinhala typing OFF", {
      icon: next ? "අ" : "A",
      duration: next ? 6000 : 2000,
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      title={on ? "Singlish typing is ON - click to type in English" : "Type Sinhala with English letters (Singlish)"}
      className={`fixed bottom-5 left-16 z-40 flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-semibold shadow-[0_12px_28px_-12px_rgba(6,11,26,0.6)] backdrop-blur transition print:hidden ${
        on ? "border-gold-500 bg-gold-500 text-navy-950" : "border-white/20 bg-navy-950/85 text-white hover:border-gold-400"
      }`}
    >
      <span className="text-base leading-none">අ</span>
      <span>{on ? "සිංහල ✓" : "Singlish"}</span>
    </button>
  );
}
