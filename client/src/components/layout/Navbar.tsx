'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navLinks: { href: string; label: string; external?: boolean }[] = [
  { href: '/', label: 'Home' },
  { href: '/book', label: 'Book Token' },
  { href: '/dashboard/analytics', label: 'Analytics' },
  { href: '/login?role=receptionist', label: 'Reception' },
  { href: '/login?role=doctor', label: 'Doctor Panel' },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
            <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-300">
              <svg width="16" height="16" viewBox="0 0 14 14" fill="none">
                <path d="M7 1v12M1 7h12" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <span className="font-extrabold text-slate-800 tracking-tight text-lg group-hover:text-blue-600 transition-colors">
              MediQueue
            </span>
          </Link>

          {/* Nav */}
          <nav className="hidden sm:flex items-center gap-1 flex-wrap">
            {navLinks.map((link) => {
              const isLoginRedirect = link.href.startsWith('/login');
              const isExternal = link.external;
              const active = !isLoginRedirect && !isExternal &&
                (pathname === link.href || (pathname !== '/' && link.href !== '/' && pathname.startsWith(link.href.split('?')[0])));

              const base = `px-3 py-1.5 rounded-xl text-sm font-bold transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 border`;
              const activeClass = 'bg-blue-50 text-blue-700 border-blue-100';
              const inactiveClass = 'text-slate-500 hover:text-slate-900 hover:bg-slate-100/80 border-transparent hover:border-slate-200 hover:shadow-sm';

              if (isExternal) {
                return (
                  <a key={link.href} href={link.href} target="_blank" rel="noreferrer"
                    className={`${base} ${inactiveClass} flex items-center gap-1`}>
                    {link.label}
                    <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" className="opacity-50"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  </a>
                );
              }

              return (
                <Link key={link.href} href={link.href}
                  className={`${base} ${active ? activeClass : inactiveClass}`}>
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile */}
          <div className="sm:hidden">
            <Link href="/book" className="px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-md hover:bg-blue-700 transition-all">
              Book Token
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
