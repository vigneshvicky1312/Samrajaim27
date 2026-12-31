import React from 'react';
import { Calendar, Clock, MapPin } from 'lucide-react';
import { SCHEDULE_DATA } from '../data/festData';

const BADGE_STYLE = {
  CEREMONY: 'border-brass-gold text-brass-gold bg-ring-charcoal',
  HEAVYWEIGHT: 'border-sarpatta-crimson text-parchment bg-sarpatta-crimson',
  MIDDLEWEIGHT: 'border-parchment/60 text-parchment bg-madras-indigo',
  FEATHERWEIGHT: 'border-ring-charcoal text-ring-charcoal bg-brass-gold',
  'MAIN EVENT': 'border-brass-gold text-parchment bg-sarpatta-crimson',
};

export default function FightSchedule() {
  return (
    <section
      id="fight-card"
      className="relative bg-[#181512] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center">
          <span className="font-sub text-xs font-bold uppercase tracking-[0.3em] text-brass-gold">
            Match Day Roster
          </span>
          <h2 className="mt-2 font-display text-5xl uppercase leading-none tracking-wide text-parchment sm:text-6xl">
            Fight <span className="text-sarpatta-crimson">Card</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl font-body text-sm text-chalk-muted sm:text-base">
            From the 09:30 AM opening bell to the 04:30 PM prize distribution—every scheduled
            management round locked and stamped.
          </p>
        </div>

        {/* Vertical Timeline */}
        <div className="relative mt-14">
          {/* Spine Line */}
          <div
            className="absolute bottom-0 left-5 top-0 w-[3px] bg-brass-gold/60 md:left-1/2 md:-translate-x-1/2"
            aria-hidden="true"
          />

          <div className="space-y-8">
            {SCHEDULE_DATA.map((item, idx) => {
              const isMainBout = item.round === 'MAIN BOUT';
              const isLeft = idx % 2 === 0;
              const badgeClasses = BADGE_STYLE[item.category] || BADGE_STYLE.CEREMONY;

              return (
                <div
                  key={`${item.round}-${item.time}`}
                  className="relative flex items-start md:items-center"
                >
                  {/* Node Marker */}
                  <div
                    className={`absolute left-5 z-10 flex h-5 w-5 -translate-x-1/2 items-center justify-center rounded-[2px] border-2 md:left-1/2 ${
                      isMainBout
                        ? 'h-6 w-6 border-parchment bg-sarpatta-crimson shadow-[0_0_0_4px_rgba(212,155,42,0.35)]'
                        : 'border-brass-gold bg-ring-charcoal'
                    }`}
                    aria-hidden="true"
                  >
                    <span
                      className={`h-1.5 w-1.5 ${
                        isMainBout ? 'bg-brass-gold' : 'bg-sarpatta-crimson'
                      }`}
                    />
                  </div>

                  {/* Card Wrapper */}
                  <div
                    className={`w-full pl-12 md:w-1/2 md:pl-0 ${
                      isLeft ? 'md:pr-10 md:text-right' : 'md:ml-auto md:pl-10 md:text-left'
                    }`}
                  >
                    <article
                      className={`rounded-[2px] border-2 p-5 transition-transform hover:-translate-y-0.5 ${
                        isMainBout
                          ? 'border-brass-gold bg-[#261615] shadow-brass'
                          : 'border-chalk-muted/40 bg-weathered-slate shadow-[4px_4px_0_#000000]'
                      }`}
                    >
                      <div
                        className={`flex flex-wrap items-center gap-2 ${
                          isLeft ? 'md:justify-end' : 'md:justify-start'
                        }`}
                      >
                        <span className="font-display text-lg uppercase tracking-wider text-brass-gold">
                          {item.round}
                        </span>
                        <span className="text-sarpatta-crimson">—</span>
                        <span className="inline-flex items-center gap-1 font-sub text-sm font-bold tracking-widest text-parchment">
                          <Clock className="h-3.5 w-3.5 text-brass-gold" />
                          {item.time}
                        </span>
                      </div>

                      <div
                        className={`mt-2 flex flex-wrap items-center gap-2 ${
                          isLeft ? 'md:justify-end' : 'md:justify-start'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-chalk-muted">
                          <Calendar className="h-3 w-3" />
                          {item.day}
                        </span>
                        <span
                          className={`rounded-[2px] border px-1.5 py-0.5 font-sub text-[10px] font-bold uppercase tracking-[0.16em] ${badgeClasses}`}
                        >
                          {item.category}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl uppercase leading-tight tracking-wide text-parchment">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 font-body text-sm leading-relaxed text-chalk-muted">
                        {item.detail}
                      </p>

                      <div
                        className={`mt-3 inline-flex items-center gap-1.5 font-sub text-xs font-semibold uppercase tracking-wider text-parchment/80 ${
                          isLeft ? 'md:flex-row-reverse' : ''
                        }`}
                      >
                        <MapPin className="h-3.5 w-3.5 text-sarpatta-crimson" />
                        <span>{item.location}</span>
                      </div>
                    </article>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
