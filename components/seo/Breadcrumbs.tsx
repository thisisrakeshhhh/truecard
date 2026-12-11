import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-[#524B43] dark:text-white/75">
      <Link href="/" className="hover:text-[#B03A20] dark:hover:text-[#E9876C]">
        Home
      </Link>
      {items.map((item) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          <ChevronRight className="h-3.5 w-3.5 text-[#5C544B] dark:text-white/60" />
          {item.href ? (
            <Link href={item.href} className="hover:text-[#B03A20] dark:hover:text-[#E9876C]">
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-[#16130F] dark:text-white">
              {item.label}
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}
