import React from 'react';
import {
  Award,
  Building2,
  Check,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  Phone,
  UserCheck,
  Users,
  Youtube,
} from 'lucide-react';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import { FEST_CONFIG, ORGANIZING_COMMITTEE, SPONSORS_DATA, VENUE_INFO } from '../data/festData';

export default function SponsorsFooter({ onOpenAdmin }) {
  return (
    <footer className="border-t-4 border-brass-gold bg-ring-charcoal text-parchment">
      {/* Corner Men Sponsor Strip */}
      <div className="border-b-2 border-brass-gold/25 bg-[#1B1815] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="font-sub text-xs font-bold uppercase tracking-[0.3em] text-brass-gold">
              Backed By Our
            </span>
            <h2 className="mt-1 font-display text-3xl uppercase tracking-wider text-parchment sm:text-4xl">
              Corner Men
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {SPONSORS_DATA.map((sponsor) => (
              <div
                key={sponsor.name}
                className="flex flex-col items-center justify-center rounded-[2px] border-2 border-parchment/30 bg-parchment px-3 py-4 text-center text-ring-charcoal grayscale transition-all hover:-translate-y-0.5 hover:border-brass-gold hover:grayscale-0"
              >
                <span className="font-display text-base uppercase leading-tight tracking-wider">
                  {sponsor.name}
                </span>
                <span className="mt-1 font-sub text-[10px] font-bold uppercase tracking-[0.16em] text-ring-charcoal/70">
                  {sponsor.role}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Contact & Organizing Committee Strip */}
      <div id="contact" className="border-b-2 border-brass-gold/25 bg-[#161310] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="font-sub text-xs font-bold uppercase tracking-[0.3em] text-brass-gold">
              Get In Touch
            </span>
            <h2 className="mt-1 font-display text-3xl uppercase tracking-wider text-parchment sm:text-4xl">
              Contact &amp; <span className="text-sarpatta-crimson">Organizing Corner</span>
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {ORGANIZING_COMMITTEE.map((person, idx) => {
              const Icon = idx === 0 ? Award : idx === 1 ? UserCheck : Users;
              return (
                <div
                  key={person.name}
                  className="flex items-start gap-4 rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate p-5 shadow-[5px_5px_0_#000000]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 border-brass-gold bg-sarpatta-crimson text-parchment">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                      {person.role}
                    </span>
                    <h3 className="mt-1 break-words font-display text-xl uppercase leading-tight tracking-wide text-parchment">
                      {person.name}
                    </h3>
                    <p className="mt-1 font-sub text-xs font-semibold uppercase tracking-wider text-chalk-muted">
                      {person.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Official Venue & Institute Address Cards */}
          <div className="mt-6 grid gap-5 lg:grid-cols-12">
            {/* Official Venue */}
            <div className="rounded-[2px] border-2 border-brass-gold bg-weathered-slate p-6 shadow-[6px_6px_0_#000000] lg:col-span-7">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 border-brass-gold bg-ring-charcoal text-brass-gold">
                  <MapPin className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                    {VENUE_INFO.officialVenue.label}
                  </span>
                  <h3 className="mt-1 break-words font-display text-2xl uppercase leading-tight tracking-wide text-parchment">
                    {VENUE_INFO.officialVenue.name}
                  </h3>
                  <p className="mt-1.5 font-body text-sm text-parchment/85">
                    {VENUE_INFO.officialVenue.address}
                  </p>
                  <p className="mt-1 font-sub text-xs font-semibold uppercase tracking-wider text-chalk-muted">
                    Landmark: <span className="text-brass-gold">{VENUE_INFO.officialVenue.landmark}</span>
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-[2px] border border-brass-gold/30 bg-ring-charcoal p-4">
                <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                  Auditorium Facilities
                </span>
                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {VENUE_INFO.officialVenue.facilities.map((fac) => (
                    <div
                      key={fac}
                      className="flex items-center gap-2 font-body text-xs font-medium text-parchment/90"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0 text-brass-gold" />
                      <span>{fac}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Institute Address */}
            <div className="flex flex-col justify-between rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate p-6 shadow-[6px_6px_0_#000000] lg:col-span-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 border-brass-gold bg-sarpatta-crimson text-parchment">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                    Host Institution
                  </span>
                  <h3 className="mt-1 font-display text-2xl uppercase leading-tight tracking-wide text-parchment">
                    {VENUE_INFO.instituteAddress.name}
                  </h3>
                  <span className="block font-sub text-xs font-bold uppercase tracking-[0.16em] text-brass-gold">
                    {VENUE_INFO.instituteAddress.university}
                  </span>
                  <p className="mt-2 font-body text-sm leading-relaxed text-parchment/85">
                    {VENUE_INFO.instituteAddress.address}
                  </p>
                </div>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${VENUE_INFO.officialVenue.name}, ${VENUE_INFO.officialVenue.address}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-[2px] border-2 border-brass-gold bg-ring-charcoal px-4 py-2.5 font-sub text-xs font-bold uppercase tracking-[0.16em] text-brass-gold transition-colors hover:bg-brass-gold hover:text-ring-charcoal"
              >
                <span>Open Venue in Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="relative overflow-hidden">
        {/* Subtle Watermarked Emblem Background */}
        <img
          src={samrajaimCrest}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 top-1/2 w-[420px] -translate-y-1/2 select-none opacity-[0.08]"
        />
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <div className="flex flex-col items-start">
              <img
                src={samrajaimCrest}
                alt="SamrajAim 2k27"
                className="h-24 w-auto object-contain drop-shadow-[0_4px_14px_rgba(0,0,0,0.75)] sm:h-28"
              />
              <div className="mt-3 font-sub text-[11px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                {FEST_CONFIG.institute}
              </div>
            </div>
            <p className="mt-4 max-w-sm font-body text-sm leading-relaxed text-chalk-muted">
              A National-Level Management Fest channeling the grit, brotherhood, and old-school
              North Madras fight-night energy—built for tomorrow’s strategists and leaders.
            </p>
          </div>

          {/* Venue Column */}
          <div className="md:col-span-4">
            <h3 className="font-sub text-xs font-bold uppercase tracking-[0.24em] text-brass-gold">
              Arena Coordinates
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-parchment/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sarpatta-crimson" />
                <span>{FEST_CONFIG.venue}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brass-gold" />
                <a
                  href={`mailto:${FEST_CONFIG.email}`}
                  className="break-all hover:text-brass-gold"
                >
                  {FEST_CONFIG.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brass-gold" />
                <a
                  href={`tel:${FEST_CONFIG.phone.replace(/\s+/g, '')}`}
                  className="hover:text-brass-gold"
                >
                  {FEST_CONFIG.phone}
                </a>
              </li>
            </ul>
          </div>

          {/* Social Column */}
          <div className="md:col-span-3">
            <h3 className="font-sub text-xs font-bold uppercase tracking-[0.24em] text-brass-gold">
              Follow The Ring
            </h3>
            <div className="mt-4 flex items-center gap-3">
              <a
                href="#top"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-chalk-muted/50 bg-weathered-slate text-parchment transition-colors hover:border-brass-gold hover:bg-sarpatta-crimson"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#top"
                aria-label="YouTube"
                className="flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-chalk-muted/50 bg-weathered-slate text-parchment transition-colors hover:border-brass-gold hover:bg-sarpatta-crimson"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${FEST_CONFIG.email}`}
                aria-label="Email"
                className="flex h-10 w-10 items-center justify-center rounded-[2px] border-2 border-chalk-muted/50 bg-weathered-slate text-parchment transition-colors hover:border-brass-gold hover:bg-sarpatta-crimson"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-chalk-muted/20 pt-6 text-center text-xs text-chalk-muted sm:flex-row">
          <span>
            © 2027 {FEST_CONFIG.displayTitle} • {FEST_CONFIG.institute}. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            <span className="font-sub uppercase tracking-[0.2em]">
              {FEST_CONFIG.stampText} • {FEST_CONFIG.estYear}
            </span>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="rounded-[2px] border border-chalk-muted/35 px-2.5 py-1 font-sub text-[10px] font-bold uppercase tracking-[0.18em] text-chalk-muted transition-colors hover:border-brass-gold hover:text-brass-gold"
              >
                Admin Desk
              </button>
            )}
          </div>
        </div>
      </div>
      </div>
    </footer>
  );
}
