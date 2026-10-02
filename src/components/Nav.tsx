'use client';

import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Home' },
  { href: '/donate', label: 'Donate' },
  { href: '/campaign', label: 'Campaign' },
  { href: '/campaign-embed-test', label: 'Embed Test' },
  { href: '/api-playground', label: 'API Playground' },
  { href: '/js-api', label: 'JS API Demo' },
];

export default function Nav() {
  const pathname = usePathname();
  return (
    <header className="bg-stone-900 text-stone-100 shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <a href="/" className="text-xl font-semibold tracking-wide text-amber-400 hover:text-amber-300 transition-colors">
          ☦ St. Nicholas Orthodox Church
        </a>
        <nav className="flex flex-wrap gap-2 text-sm">
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className={`px-3 py-1.5 rounded transition-colors ${
                pathname === href
                  ? 'bg-amber-600 text-white'
                  : 'hover:bg-stone-700 text-stone-300 hover:text-white'
              }`}
            >
              {label}
            </a>
          ))}
          <a
            href="https://agrrnpfp.donorsupport.co"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded transition-colors border border-stone-600 hover:border-amber-400 text-stone-300 hover:text-amber-400"
          >
            Donor Portal
          </a>
        </nav>
      </div>
    </header>
  );
}
