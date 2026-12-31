import React from 'react';
import { motion } from 'framer-motion';
import { Award, Shield, Trophy } from 'lucide-react';
import { FEST_CONFIG } from '../data/festData';

const RING_PILLARS = [
  {
    icon: Trophy,
    stat: '6 BOUTS',
    label: 'Sanctioned Events',
  },
  {
    icon: Shield,
    stat: '50+ COLLEGES',
    label: 'National B-Schools',
  },
  {
    icon: Award,
    stat: '₹1L+ PRIZE POOL',
    label: 'Championship Purse',
  },
];

export default function AboutRing() {
  return (
    <section id="the-ring" className="relative bg-ring-charcoal py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Torn Parchment Sheet */}
        <div className="clip-torn relative bg-parchment px-6 py-14 text-ring-charcoal shadow-[8px_8px_0_rgba(0,0,0,0.65)] sm:px-12 sm:py-16 lg:px-16">
          {/* Top Rules Strip */}
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b-2 border-ring-charcoal/80 pb-4">
            <span className="font-sub text-xs font-bold uppercase tracking-[0.26em] text-sarpatta-crimson">
              {FEST_CONFIG.institute} • National Edition
            </span>
            <span className="font-tamil text-sm font-bold text-ring-charcoal">
              பாரம்பரியத்தின் களம்
            </span>
          </div>

          <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Story Copy */}
            <div className="lg:col-span-8">
              <h2 className="font-display text-4xl uppercase leading-none tracking-wide text-ring-charcoal sm:text-6xl">
                Stepping Into{' '}
                <span className="text-sarpatta-crimson">The Ring</span>
              </h2>

              <p className="mt-6 font-body text-base font-medium leading-relaxed text-ring-charcoal/90 sm:text-lg">
                Inspired by the electric spirit of 1970s North Madras boxing clubs,{' '}
                <strong className="font-bold text-ring-charcoal">{FEST_CONFIG.name}</strong>{' '}
                is our flagship <strong className="font-bold">National-Level Management Fest</strong>.
                No gloss, no shortcuts—just sharp strategy, crisis leadership, trading-floor grit,
                and B-schools from across India fighting under one banner for the championship belt.
              </p>

              <p className="mt-4 font-body text-base leading-relaxed text-ring-charcoal/80">
                From surviving the Best Manager stress room to untangling live case studies,
                reviving brands on stage, and dominating the virtual stock war, every round earns
                crucial points toward your college’s place on the chalkboard standings.
              </p>

              {/* Corner Stats */}
              <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {RING_PILLARS.map(({ icon: Icon, stat, label }) => (
                  <div
                    key={label}
                    className="flex items-center gap-3.5 rounded-[2px] border-2 border-ring-charcoal bg-[#E5D8BE] px-4 py-3.5 shadow-[3px_3px_0_#141210]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-ring-charcoal bg-sarpatta-crimson text-parchment">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="font-display text-2xl leading-none text-ring-charcoal">
                        {stat}
                      </div>
                      <div className="mt-0.5 font-sub text-[11px] font-bold uppercase tracking-[0.12em] text-ring-charcoal/75">
                        {label}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Distressed Stamp Badge */}
            <div className="flex flex-col items-center justify-center lg:col-span-4">
              <motion.div
                initial={{ scale: 1.45, rotate: -26, opacity: 0 }}
                whileInView={{ scale: 1, rotate: -12, opacity: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="stamp-distressed relative flex h-52 w-52 flex-col items-center justify-center rounded-full border-[5px] border-sarpatta-crimson p-4 text-center text-sarpatta-crimson outline outline-2 outline-offset-[-10px] outline-sarpatta-crimson sm:h-56 sm:w-56"
              >
                <span className="font-sub text-[10px] font-bold uppercase tracking-[0.24em]">
                  Alagappa Mgmt
                </span>
                <span className="my-1 font-display text-4xl uppercase leading-none tracking-wide sm:text-[2.6rem]">
                  {FEST_CONFIG.stampText}
                </span>
                <span className="border-y-2 border-sarpatta-crimson px-2 py-0.5 font-sub text-[11px] font-bold uppercase tracking-[0.22em]">
                  {FEST_CONFIG.estYear}
                </span>
                <span className="mt-1.5 font-tamil text-sm font-bold">
                  {FEST_CONFIG.ctaTamil}
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
