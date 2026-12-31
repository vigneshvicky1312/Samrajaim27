import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock, Trophy, Users } from 'lucide-react';
import { EVENT_CATEGORIES, EVENTS_DATA } from '../data/festData';

const CATEGORY_COLORS = {
  Heavyweight: 'bg-sarpatta-crimson text-parchment border-brass-gold',
  Middleweight: 'bg-madras-indigo text-parchment border-parchment/70',
  Featherweight: 'bg-brass-gold text-ring-charcoal border-ring-charcoal',
};

export default function EventsSection({ onSelectEvent }) {
  const [activeCategory, setActiveCategory] = useState('All');

  const filteredEvents =
    activeCategory === 'All'
      ? EVENTS_DATA
      : EVENTS_DATA.filter((event) => event.category === activeCategory);

  return (
    <section
      id="the-bouts"
      className="relative overflow-hidden border-y-2 border-brass-gold/30 bg-ring-charcoal py-20 sm:py-24"
    >
      {/* Subtle Halftone Corner Header Wash */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-56 halftone-bg opacity-35"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-sub text-xs font-bold uppercase tracking-[0.28em] text-brass-gold">
              6 Flagship Management Showdowns
            </span>
            <h2 className="mt-2 font-display text-5xl uppercase leading-none tracking-wide text-parchment sm:text-6xl">
              The 6 <span className="text-sarpatta-crimson">Bouts</span>
            </h2>
          </div>

          <p className="max-w-md font-body text-sm leading-relaxed text-chalk-muted sm:text-base">
            Pick your weight class and tap any fight card to inspect official rules, team size,
            corner coordinator, and instant registration.
          </p>
        </div>

        {/* Filter Tabs */}
        <div
          className="mt-10 flex flex-wrap gap-3"
          role="tablist"
          aria-label="Filter events by weight class"
        >
          {EVENT_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-[2px] border-2 px-4 py-2.5 font-sub text-xs font-bold uppercase tracking-[0.16em] transition-all sm:text-sm ${
                  isActive
                    ? 'border-parchment bg-sarpatta-crimson text-parchment shadow-brass'
                    : 'border-chalk-muted/40 bg-weathered-slate text-chalk-muted hover:border-brass-gold hover:text-parchment'
                }`}
              >
                <span>{cat.label}</span>
                {cat.subtitle && (
                  <span
                    className={`ml-1.5 text-[10px] font-semibold opacity-80 ${
                      isActive ? 'text-brass-gold' : 'text-chalk-muted'
                    }`}
                  >
                    ({cat.subtitle})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Fight-Card Grid (3x2 desktop, 2x3 tablet, 1x6 mobile) */}
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event, idx) => {
            const badgeStyle = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Heavyweight;
            return (
              <motion.button
                key={event.id}
                type="button"
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.38, delay: idx * 0.06 }}
                onClick={() => onSelectEvent(event)}
                className="group relative flex flex-col justify-between rounded-[2px] border-2 border-chalk-muted/50 bg-weathered-slate p-6 text-left shadow-[4px_4px_0_#000000] transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:border-brass-gold hover:bg-[#2a1716] hover:shadow-[6px_6px_0_#B51F24] focus:outline-none focus:ring-2 focus:ring-brass-gold"
              >
                {/* Corner Registration Brackets */}
                <span className="pointer-events-none absolute left-1.5 top-1.5 h-3.5 w-3.5 border-l-2 border-t-2 border-brass-gold/70 transition-colors group-hover:border-sarpatta-crimson" />
                <span className="pointer-events-none absolute right-1.5 top-1.5 h-3.5 w-3.5 border-r-2 border-t-2 border-brass-gold/70 transition-colors group-hover:border-sarpatta-crimson" />
                <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-3.5 w-3.5 border-b-2 border-l-2 border-brass-gold/70 transition-colors group-hover:border-sarpatta-crimson" />
                <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-3.5 w-3.5 border-b-2 border-r-2 border-brass-gold/70 transition-colors group-hover:border-sarpatta-crimson" />

                <div>
                  {/* Top Meta Row */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-block rounded-[2px] border px-2 py-0.5 font-sub text-[10px] font-bold uppercase tracking-[0.18em] ${badgeStyle}`}
                    >
                      {event.category}
                    </span>
                    <span className="rounded-[2px] border border-brass-gold/60 bg-ring-charcoal px-2 py-0.5 font-sub text-[11px] font-bold uppercase tracking-[0.18em] text-brass-gold">
                      {event.boutNumber}
                    </span>
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="mt-4 font-display text-2xl uppercase leading-tight tracking-wide text-parchment transition-colors group-hover:text-brass-gold sm:text-[1.75rem]">
                    {event.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="font-sub text-xs font-bold uppercase tracking-[0.14em] text-brass-gold">
                      {event.subtitle}
                    </span>
                    <span className="text-chalk-muted/50">•</span>
                    <span className="font-tamil text-xs font-semibold tracking-wider text-sarpatta-crimson group-hover:text-parchment">
                      {event.tamilTag}
                    </span>
                  </div>

                  <p className="mt-3 font-body text-sm leading-relaxed text-chalk-muted">
                    {event.description}
                  </p>
                </div>

                {/* Bottom Card Footer */}
                <div className="mt-6 border-t border-chalk-muted/25 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-parchment/90">
                    <span className="inline-flex items-center gap-1.5 font-sub font-semibold uppercase tracking-wider">
                      <Users className="h-3.5 w-3.5 text-brass-gold" />
                      {event.teamSize}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-sub font-semibold uppercase tracking-wider">
                      <Clock className="h-3.5 w-3.5 text-brass-gold" />
                      {event.duration}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1.5">
                      <Trophy className="h-4 w-4 text-brass-gold" />
                      <span className="font-display text-xl tracking-wide text-brass-gold">
                        {event.prizePool}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 font-sub text-xs font-bold uppercase tracking-[0.16em] text-parchment transition-colors group-hover:text-brass-gold">
                      Details
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
