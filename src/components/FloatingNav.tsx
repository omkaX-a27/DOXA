import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LayoutGrid, LogOut, X } from 'lucide-react';
import type { User } from 'firebase/auth';

interface FloatingNavProps {
  onNavigate: (sectionId: string) => void;
  user: User | null;
  authReady: boolean;
  onOpenAuth: () => void;
  onLogout: () => void;
}

const CENTER_LINKS = [
  { label: 'Workflows', id: 'workflows' },
  { label: 'Languages', id: 'proof' },
  { label: 'Architecture', id: 'differentiation' },
];

const DRAWER_PRIMARY = [
  { label: 'Command Studio', id: 'top', note: '01' },
  { label: 'Workflows', id: 'workflows', note: '02' },
  { label: 'Languages', id: 'proof', note: '03' },
  { label: 'Architecture', id: 'differentiation', note: '04' },
];

const DRAWER_SOCIALS = [
  { label: 'X / Twitter', href: 'https://x.com' },
  { label: 'GitHub', href: 'https://github.com' },
  { label: 'LinkedIn', href: 'https://linkedin.com' },
  { label: 'hello@d0xa.in', href: 'mailto:hello@d0xa.in' },
];

export function FloatingNav({
  onNavigate,
  user,
  authReady,
  onOpenAuth,
  onLogout,
}: FloatingNavProps) {
  const [open, setOpen] = useState(false);
  const [hiddenByFooter, setHiddenByFooter] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const footerEl = document.getElementById('footer') ?? document.querySelector('footer');
    if (!footerEl) return;

    const updateVisibility = () => {
      const rect = footerEl.getBoundingClientRect();
      // Hide once the footer meaningfully enters the viewport so lower CTAs and footer links stay unobstructed
      const overlapThreshold = window.innerHeight * 0.9;
      setHiddenByFooter(rect.top < overlapThreshold && rect.bottom > 0);
    };

    const observer = new IntersectionObserver(
      () => {
        updateVisibility();
      },
      {
        rootMargin: '0px 0px -10% 0px',
        threshold: [0, 0.05, 0.15, 0.3],
      }
    );

    observer.observe(footerEl);
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    updateVisibility();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (hiddenByFooter && open) {
      setOpen(false);
    }
  }, [hiddenByFooter, open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [open]);

  const handleLink = (id: string) => {
    setOpen(false);
    onNavigate(id);
  };

  const userInitial = (user?.displayName || user?.email || 'D')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header
      aria-hidden={hiddenByFooter}
      className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center px-4 pt-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:pt-5 ${
        hiddenByFooter ? '-translate-y-4 opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <div
        ref={navRef}
        className={`relative w-full max-w-[600px] ${
          hiddenByFooter ? 'pointer-events-none invisible' : 'pointer-events-auto'
        }`}
      >
        <nav
          aria-label="Primary navigation"
          className="doxa-nav-pill flex h-12 items-center justify-between gap-3 rounded-full px-4 sm:px-5"
        >
          {/* Wordmark */}
          <button
            type="button"
            onClick={() => handleLink('top')}
            className="font-display text-[14px] font-bold tracking-[-0.02em] text-[#0F1115] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD] rounded-sm"
          >
            D0XA<sup className="ml-0.5 text-[8px] font-semibold text-[#64748B]">™</sup>
          </button>

          {/* Three quiet center links */}
          <div className="hidden sm:flex items-center gap-5">
            {CENTER_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLink(link.id)}
                className="text-[13px] font-medium text-[#475569] transition-colors duration-150 hover:text-[#0F1115] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD] rounded-sm"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {authReady && (
              user ? (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  title={user.email ?? 'Account'}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#0F1115]/[0.08] bg-white/80 pl-1 pr-2.5 text-[12px] font-medium text-[#0F1115] transition-colors hover:border-[#246BFD]/35 hover:text-[#246BFD] cursor-pointer whitespace-nowrap"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt=""
                      className="h-6 w-6 rounded-full object-cover"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#246BFD] text-[10.5px] font-semibold text-white">
                      {userInitial}
                    </span>
                  )}
                  <span className="hidden max-w-[92px] truncate sm:inline">
                    {user.displayName?.split(' ')[0] || user.email?.split('@')[0]}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="inline-flex h-8 items-center rounded-full border border-[#0F1115]/[0.1] bg-white/85 px-3 text-[12px] font-semibold text-[#0F1115] transition-colors hover:border-[#246BFD]/45 hover:text-[#246BFD] cursor-pointer whitespace-nowrap"
                >
                  Log in
                </button>
              )
            )}

            {/* Quick logout icon button when signed in */}
            {authReady && user && (
              <button
                type="button"
                onClick={onLogout}
                aria-label="Log out"
                title="Log out"
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#64748B] transition-colors hover:bg-[#0F1115]/[0.06] hover:text-[#0F1115] cursor-pointer shrink-0"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            )}

            {/* Compact grid/menu button */}
            <button
              type="button"
              aria-label={open ? 'Close navigation drawer' : 'Open navigation drawer'}
              aria-expanded={open}
              onClick={() => setOpen((prev) => !prev)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#0F1115] transition-colors duration-150 hover:bg-[#0F1115]/[0.06] cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#246BFD]"
            >
              {open ? (
                <X className="h-4 w-4" strokeWidth={2} />
              ) : (
                <LayoutGrid className="h-4 w-4" strokeWidth={1.85} />
              )}
            </button>
          </div>
        </nav>

        {/* Smooth hazy glass dropdown drawer */}
        <div
          aria-hidden={!open}
          className={`doxa-nav-drawer absolute inset-x-0 top-14 origin-top rounded-[16px] p-5 transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            open
              ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
              : 'pointer-events-none -translate-y-1.5 scale-[0.985] opacity-0'
          }`}
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-12 sm:gap-6">
            <div className="sm:col-span-7">
              <p className="mb-2.5 font-mono text-[10px] tracking-[0.12em] text-[#64748B]">
                NAVIGATION
              </p>
              <div className="flex flex-col">
                {DRAWER_PRIMARY.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLink(item.id)}
                    className="group flex items-center justify-between rounded-[8px] px-2.5 py-2 text-left transition-colors hover:bg-[#0F1115]/[0.05] cursor-pointer"
                  >
                    <span className="flex items-baseline gap-2.5">
                      <span className="font-mono text-[10px] text-[#64748B] tabular-nums">
                        {item.note}
                      </span>
                      <span className="text-[14px] font-medium text-[#0F1115]">
                        {item.label}
                      </span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#64748B] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#246BFD]" />
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#0F1115]/[0.08] pt-4 sm:col-span-5 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <p className="mb-2.5 font-mono text-[10px] tracking-[0.12em] text-[#64748B]">
                SOCIAL
              </p>
              <div className="flex flex-col">
                {DRAWER_SOCIALS.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                    onClick={() => setOpen(false)}
                    className="group flex items-center justify-between rounded-[8px] px-2 py-2 text-[13px] font-medium text-[#475569] transition-colors hover:bg-[#0F1115]/[0.05] hover:text-[#0F1115]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#94A3B8] transition-colors group-hover:text-[#246BFD]" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
