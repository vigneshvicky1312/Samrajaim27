import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import { FEST_CONFIG } from '../data/festData';

export default function Preloader({ visible, onSkip }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
          onClick={onSkip}
          className="fixed inset-0 z-[70] flex cursor-pointer flex-col items-center justify-center overflow-hidden border-b-4 border-brass-gold bg-ring-charcoal px-4 text-center"
          role="status"
          aria-live="polite"
          aria-label="Loading SamrajAim 2k27"
        >
          {/* Pulsing Crimson Spotlight */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(181,31,36,0.45)_0%,rgba(212,155,42,0.14)_40%,rgba(20,18,16,0)_72%)] animate-pulse-ring"
            aria-hidden="true"
          />

          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="relative font-tamil text-base font-bold tracking-[0.22em] text-brass-gold sm:text-lg"
          >
            {FEST_CONFIG.taglineTamil}
          </motion.span>

          <motion.img
            src={samrajaimCrest}
            alt="SamrajAim 2k27"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.04 }}
            className="relative mb-3 h-28 w-auto object-contain drop-shadow-[0_6px_24px_rgba(212,155,42,0.35)] sm:h-36"
          />

          <motion.div
            initial={{ scale: 1.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.08 }}
            className="relative mt-2 font-display text-7xl uppercase leading-none tracking-wider text-parchment text-shadow-crimson sm:text-9xl"
          >
            ROUND 1
          </motion.div>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut', delay: 0.12 }}
            className="mt-5 h-[3px] w-52 origin-center bg-brass-gold sm:w-72"
          />

          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.22, duration: 0.25 }}
            className="relative mt-4 font-sub text-xs font-bold uppercase tracking-[0.3em] text-chalk-muted sm:text-sm"
          >
            {FEST_CONFIG.institute} • {FEST_CONFIG.displayTitle}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
