import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Calendar, Ticket } from 'lucide-react';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import nationalMeetBanner from '../assets/national-meet-banner.png';
import { FEST_CONFIG } from '../data/festData';

export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Subtle theatrical parallax on the full-bleed poster
  const posterY = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const posterScale = useTransform(scrollYProgress, [0, 1], [1, 1.05]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 24]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-[calc(100svh-72px)] flex-col justify-between overflow-hidden bg-ring-charcoal"
    >
      {/* Full-Bleed Atmospheric Crest Canvas — NO BOX, NO BORDER */}
      <motion.div
        style={{ y: posterY, scale: posterScale }}
        className="pointer-events-none relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center justify-center px-4 pt-6 sm:pt-8"
      >
        <div className="relative flex w-full flex-col items-center">
          {/* Accessible Semantic H1 */}
          <h1 className="sr-only">
            {FEST_CONFIG.institute} presents {FEST_CONFIG.displayTitle} — National-Level Management Fest
          </h1>

          {/* Institute Header */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mb-2 flex flex-col items-center text-center sm:mb-3"
          >
            <span className="font-sub text-xs font-bold uppercase tracking-[0.28em] text-parchment sm:text-sm md:text-base">
              {FEST_CONFIG.institute}
            </span>
            <div className="mt-1.5 flex items-center gap-3">
              <span className="h-[1px] w-12 bg-gradient-to-r from-transparent to-brass-gold sm:w-24" />
              <span className="font-serif text-xs italic tracking-[0.22em] text-brass-gold sm:text-sm">
                presents
              </span>
              <span className="h-[1px] w-12 bg-gradient-to-l from-transparent to-brass-gold sm:w-24" />
            </div>
          </motion.div>

          {/* Transparent Crest Logo Artwork */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.15, ease: 'easeOut' }}
            className="relative mx-auto w-full max-w-[700px] sm:max-w-[760px] lg:max-w-[820px]"
          >
            <img
              src={samrajaimCrest}
              alt="SamrajAim 2k27"
              className="mx-auto block max-h-[42vh] w-full object-contain sm:max-h-[48vh] lg:max-h-[52vh]"
              style={{
                filter:
                  'drop-shadow(0 16px 36px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 28px rgba(212, 155, 42, 0.18)) contrast(1.04) saturate(1.08)',
              }}
            />
          </motion.div>

          {/* Transparent "A National Management Meet" Banner */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: 'easeOut' }}
            className="relative mx-auto -mt-1 w-full max-w-[420px] sm:max-w-[500px] lg:max-w-[560px]"
          >
            <img
              src={nationalMeetBanner}
              alt="A National Management Meet"
              className="mx-auto block max-h-[14vh] w-full object-contain sm:max-h-[16vh]"
              style={{
                filter:
                  'drop-shadow(0 8px 20px rgba(0, 0, 0, 0.85)) drop-shadow(0 0 18px rgba(212, 155, 42, 0.16)) contrast(1.05) saturate(1.08)',
              }}
            />
          </motion.div>
        </div>
      </motion.div>

      {/* Seamless Warm Ambient Glow behind poster */}
      <div
        className="pointer-events-none absolute left-1/2 top-[38%] -z-0 h-[520px] w-[880px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(212,155,42,0.22)_0%,rgba(181,31,36,0.14)_38%,rgba(20,18,16,0)_72%)] blur-2xl"
        aria-hidden="true"
      />

      {/* Bottom Cinematic Dark Gradient Fade */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-ring-charcoal via-ring-charcoal/90 to-transparent"
        aria-hidden="true"
      />

      {/* Foreground Fight-Night Control Deck (CTAs) */}
      <motion.div
        style={{ y: contentY }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.25 }}
        className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-12 pt-4 text-center sm:px-6 lg:pb-14"
      >
        {/* Subtle Meta Tagline */}
        <div className="mb-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-bold uppercase tracking-[0.22em] text-parchment/90 sm:text-xs">
          <span className="font-tamil text-sm font-bold tracking-wider text-brass-gold">
            {FEST_CONFIG.taglineTamil}
          </span>
          <span className="text-sarpatta-crimson">■</span>
          <span className="font-sub text-parchment">{FEST_CONFIG.badge}</span>
          <span className="hidden text-sarpatta-crimson sm:inline">■</span>
          <span className="inline-flex items-center gap-1.5 font-sub text-chalk-muted">
            <Calendar className="h-3.5 w-3.5 text-brass-gold" />
            {FEST_CONFIG.dates}
          </span>
        </div>

        {/* Primary & Secondary CTAs */}
        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="#register"
            className="shadow-brass inline-flex w-full items-center justify-center gap-2 rounded-[2px] border-2 border-parchment bg-sarpatta-crimson px-7 py-3.5 font-display text-lg uppercase tracking-[0.12em] text-parchment sm:w-auto whitespace-nowrap"
          >
            <Ticket className="h-5 w-5" />
            <span>Claim Your Pass</span>
          </a>
          <a
            href="#the-bouts"
            className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] border-2 border-brass-gold bg-ring-charcoal/80 px-6 py-3.5 font-sub text-sm font-bold uppercase tracking-[0.16em] text-brass-gold transition-colors hover:bg-brass-gold hover:text-ring-charcoal sm:w-auto whitespace-nowrap"
          >
            <span>View The 6 Bouts</span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
