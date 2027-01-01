import { getTodaysWishes, Wish } from "@/lib/wishes";

// Greeting cards under the home page's main photo (admin: Website > Wishes): New
// Year, Poya days, Tamil festivals ... Each shows on its own day only;
// nothing on other days or when staff hide it.
export default async function WishCards() {
  const wishes = await getTodaysWishes();
  if (wishes.length == 0) {
    return null;
  }
  return (
    <section aria-label="Greetings" className="bg-navy-50 py-8 print:hidden">
      <div className="container-page space-y-6">
        {wishes.map((wish) => (
          <article
            key={wish.id}
            className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-gold-500/50 bg-linear-to-br from-navy-900 to-navy-950 text-white shadow-[0_24px_48px_-28px_rgba(6,11,26,0.8)] sm:flex sm:items-stretch"
          >
            <div className="relative grid min-h-44 shrink-0 place-items-center bg-white/5 sm:w-72">
              {wish.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={wish.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <WishArt kind={wish.kind} />
              )}
            </div>
            <div className="flex flex-1 flex-col justify-center p-6 text-center sm:p-8 sm:text-left">
              <h2 className="font-display text-2xl text-gold-400 sm:text-3xl">{wish.title}</h2>
              {wish.titleSi ? <p lang="si" className="mt-3 text-lg leading-relaxed">{wish.titleSi}</p> : null}
              {wish.titleTa ? <p lang="ta" className="mt-2 text-lg leading-relaxed">{wish.titleTa}</p> : null}
              {wish.message ? <p className="mt-3 whitespace-pre-line text-white/80">{wish.message}</p> : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

// Drawing for a wish without a picture: full moon, oil lamp, globe or fireworks
function WishArt({ kind }: { kind: Wish["kind"] }) {
  return (
    <svg viewBox="0 0 120 120" className="h-36 w-36 text-gold-400" aria-hidden="true">
      {kind == "POYA" ? (
        <>
          <circle cx="60" cy="60" r="50" fill="currentColor" opacity="0.12" />
          <circle cx="60" cy="60" r="40" fill="currentColor" opacity="0.2" />
          <circle cx="60" cy="60" r="31" fill="#fdf3d0" />
          <g fill="#e9d79b">
            <circle cx="50" cy="52" r="6" />
            <circle cx="69" cy="66" r="8" />
            <circle cx="66" cy="45" r="3.5" />
            <circle cx="50" cy="72" r="4" />
          </g>
        </>
      ) : kind == "TAMIL" ? (
        <>
          <circle cx="60" cy="48" r="34" fill="currentColor" opacity="0.14" />
          <path d="M60 20c12 16 15 24 15 32a15 15 0 0 1-30 0c0-8 3-16 15-32Z" fill="#f59e0b" />
          <path d="M60 38c6 8 7 12 7 16a7 7 0 0 1-14 0c0-4 1-8 7-16Z" fill="#fdf3d0" />
          <path d="M18 70h84c-4 20-20 30-42 30S22 90 18 70Z" fill="currentColor" />
          <path d="M44 100h32l6 8H38Z" fill="currentColor" opacity="0.7" />
        </>
      ) : kind == "WORLD" ? (
        <g fill="none" stroke="currentColor" strokeWidth="2.5">
          <circle cx="60" cy="60" r="50" fill="currentColor" stroke="none" opacity="0.12" />
          <circle cx="60" cy="60" r="38" />
          <ellipse cx="60" cy="60" rx="17" ry="38" />
          <path d="M60 22v76M22 60h76M28 41h64M28 79h64" />
        </g>
      ) : (
        <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <g key={angle} transform={`rotate(${angle} 60 60)`}>
              <path d="M60 46V24" />
              <circle cx="60" cy="14" r="2.5" fill="currentColor" stroke="none" />
              <path d="M60 40V30" transform="rotate(22.5 60 60)" opacity="0.6" />
            </g>
          ))}
          <circle cx="60" cy="60" r="5" fill="#fdf3d0" stroke="none" />
        </g>
      )}
    </svg>
  );
}
