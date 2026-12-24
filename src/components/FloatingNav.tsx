import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LayoutGrid, X } from 'lucide-react';

interface FloatingNavProps {
  onNavigate: (sectionId: string) => void;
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

export function FloatingNav({ onNavigate }: FloatingNavProps) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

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

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-4 sm:pt-5">
      <div ref={navRef} className="pointer-events-auto relative w-full max-w-[540px]">
        <nav
          aria-label="Primary navigation"
          className="doxa-nav-pill flex h-12 items-center justify-between gap-4 rounded-full px-4 sm:px-5"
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
          <div className="hidden sm:flex items-center gap-6">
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
