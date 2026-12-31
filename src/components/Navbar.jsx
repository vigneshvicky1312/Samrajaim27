import React, { useState } from 'react';
import { Menu, Volume2, VolumeX, X } from 'lucide-react';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import { FEST_CONFIG } from '../data/festData';

const NAV_LINKS = [
  { label: 'The Ring', href: '#the-ring' },
  { label: 'The 6 Bouts', href: '#the-bouts' },
  { label: 'Fight Card', href: '#fight-card' },
  { label: 'Register', href: '#register' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar({ isMuted, onToggleSound }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-brass-gold/80 bg-ring-charcoal/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo Lockup */}
        <a
          href="#top"
          className="group flex items-center gap-3 focus:outline-none"
          aria-label="SamrajAim 2k27 Home"
        >
          <img
            src={samrajaimCrest}
            alt="SamrajAim 2k27"
            className="h-12 w-auto object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-105 sm:h-14"
          />
          <div className="hidden leading-none sm:block">
            <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-brass-gold">
              Alagappa Inst. of Mgmt
            </span>
            <span className="mt-1 block font-sub text-[9px] font-semibold uppercase tracking-[0.22em] text-chalk-muted">
              National Management Meet
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative font-sub text-sm font-semibold uppercase tracking-[0.14em] text-parchment transition-colors hover:text-brass-gold after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-sarpatta-crimson after:transition-all hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={isMuted ? 'Unmute boxing bell sound' : 'Mute boxing bell sound'}
            title={isMuted ? 'Bell sound muted — click to enable' : 'Bell sound ON — click to mute'}
            className={`flex items-center gap-2 rounded-[2px] border-2 px-3 py-1.5 font-sub text-xs font-bold uppercase tracking-widest transition-all ${
              isMuted
                ? 'border-chalk-muted/60 bg-weathered-slate text-chalk-muted hover:border-brass-gold hover:text-parchment'
                : 'border-brass-gold bg-sarpatta-crimson text-parchment shadow-[2px_2px_0_#D49B2A]'
            }`}
          >
            {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            <span className="hidden sm:inline">{isMuted ? 'Bell Off' : 'Bell On'}</span>
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
            className="flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-brass-gold bg-weathered-slate text-parchment md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <nav
          className="border-t-2 border-brass-gold/40 bg-weathered-slate px-4 pb-5 pt-3 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col divide-y divide-chalk-muted/20">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 font-sub text-base font-semibold uppercase tracking-[0.16em] text-parchment transition-colors hover:text-brass-gold"
              >
                {link.label}
              </a>
            ))}
          </div>
          <p className="mt-3 font-tamil text-xs font-semibold text-brass-gold">
            {FEST_CONFIG.institute} • {FEST_CONFIG.taglineTamil}
          </p>
        </nav>
      )}
    </header>
  );
}
