// Singlish -> Sinhala: type Sinhala with English letters (phonetic), e.g.
//   amma -> අම්ම   ammaa -> අම්මා   ayuboowan -> අයුබෝවන්   laxkaawa -> ලංකාව
// Consonant + vowel make one letter (k + aa = කා); a consonant with no vowel
// after it gets the hal kirima (k = ක්). Capitals pick the "heavy" letters
// (T ඨ, D ඪ, N ණ, L ළ, Sh ෂ ...). x = ං (anusvara), H = ඃ (visarga).

const CONSONANTS: [string, string][] = [
  ["Sh", "ෂ"], ["Th", "ථ"], ["Dh", "ධ"], ["Ch", "ඡ"], ["kh", "ඛ"], ["gh", "ඝ"], ["ng", "ඟ"], ["ch", "ච"],
  ["jh", "ඣ"], ["ny", "ඤ"], ["th", "ත"], ["dh", "ද"], ["ph", "ඵ"], ["bh", "භ"], ["sh", "ශ"],
  ["k", "ක"], ["g", "ග"], ["j", "ජ"], ["t", "ට"], ["T", "ඨ"], ["d", "ඩ"], ["D", "ඪ"], ["n", "න"], ["N", "ණ"],
  ["p", "ප"], ["b", "බ"], ["m", "ම"], ["y", "ය"], ["r", "ර"], ["l", "ල"], ["L", "ළ"], ["v", "ව"], ["w", "ව"],
  ["s", "ස"], ["h", "හ"], ["f", "ෆ"], ["z", "ස"], ["c", "ක"], ["q", "ක"],
];

// [typed, letter on its own, sign after a consonant]
const VOWELS: [string, string, string][] = [
  ["aee", "ඈ", "ෑ"], ["Aa", "ඈ", "ෑ"], ["aa", "ආ", "ා"], ["ae", "ඇ", "ැ"], ["ai", "ඓ", "ෛ"], ["au", "ඖ", "ෞ"],
  ["A", "ඇ", "ැ"], ["a", "අ", ""], ["ii", "ඊ", "ී"], ["i", "ඉ", "ි"], ["uu", "ඌ", "ූ"], ["u", "උ", "ු"],
  ["ee", "ඒ", "ේ"], ["e", "එ", "ෙ"], ["oo", "ඕ", "ෝ"], ["o", "ඔ", "ො"], ["I", "ඊ", "ී"], ["U", "ඌ", "ූ"],
  ["E", "ඒ", "ේ"], ["O", "ඕ", "ෝ"],
];

const HAL = "්";

function match<T extends [string, ...string[]]>(list: T[], text: string, at: number): T | undefined {
  return list.find(([typed]) => text.startsWith(typed, at)) ?? list.find(([typed]) => text.toLowerCase().startsWith(typed, at) && typed == typed.toLowerCase());
}

export function singlishToSinhala(text: string): string {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const consonant = match(CONSONANTS, text, i);
    if (consonant) {
      i += consonant[0].length;
      const vowel = match(VOWELS, text, i);
      if (vowel) {
        out += consonant[1] + vowel[2];
        i += vowel[0].length;
      } else {
        out += consonant[1] + HAL;
      }
      continue;
    }
    const vowel = match(VOWELS, text, i);
    if (vowel) {
      out += vowel[1];
      i += vowel[0].length;
      continue;
    }
    const char = text[i];
    out += char == "x" || char == "X" ? "ං" : char == "H" ? "ඃ" : char;
    i += 1;
  }
  return out;
}
