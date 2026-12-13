import type { TocHeading } from '@/lib/learn/content';

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
  if (!headings || headings.length === 0) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="rounded-3xl border border-[#E3DACF] bg-white p-5 dark:border-white/12 dark:bg-[#1E1A15]"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/70">
        On this page
      </p>
      <ul className="mt-3 space-y-2 text-xs">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="text-[#524B43] hover:text-[#B03A20] hover:underline dark:text-white/75 dark:hover:text-[#E9876C]"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
