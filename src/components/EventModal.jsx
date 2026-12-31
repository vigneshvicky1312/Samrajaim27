import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Phone, ShieldAlert, Ticket, Trophy, Users, X } from 'lucide-react';

export default function EventModal({ event, onClose, onQuickRegister }) {
  useEffect(() => {
    if (!event) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [event, onClose]);

  return (
    <AnimatePresence>
      {event && (
        <motion.div
          key="event-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/82 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="event-modal-card"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[2px] border-4 border-brass-gold bg-weathered-slate text-parchment shadow-[8px_8px_0_#B51F24]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b-2 border-brass-gold/60 bg-ring-charcoal px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-[2px] border border-brass-gold/70 bg-weathered-slate px-2 py-0.5 font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-brass-gold">
                    {event.boutNumber}
                  </span>
                  <span className="rounded-[2px] border border-brass-gold bg-sarpatta-crimson px-2 py-0.5 font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-parchment">
                    {event.category}
                  </span>
                  <span className="font-tamil text-xs font-semibold text-brass-gold">
                    {event.tamilTag}
                  </span>
                </div>
            <h3
              id="event-modal-title"
              className="mt-2 font-display text-3xl uppercase leading-none tracking-wide text-parchment sm:text-4xl"
            >
              {event.title}
            </h3>
            <p className="mt-1 font-sub text-sm font-bold uppercase tracking-[0.16em] text-brass-gold">
              {event.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] border-2 border-chalk-muted/60 bg-weathered-slate text-parchment transition-colors hover:border-brass-gold hover:bg-sarpatta-crimson"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="font-body text-sm leading-relaxed text-parchment/90 sm:text-base">
            {event.description}
          </p>

          {/* Key Metadata Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-[2px] border border-chalk-muted/40 bg-ring-charcoal p-3">
              <div className="flex items-center gap-1.5 text-brass-gold">
                <Trophy className="h-4 w-4" />
                <span className="font-sub text-[10px] font-bold uppercase tracking-widest">
                  Prize
                </span>
              </div>
              <div className="mt-1 font-display text-xl text-parchment">{event.prizePool}</div>
            </div>

            <div className="rounded-[2px] border border-chalk-muted/40 bg-ring-charcoal p-3">
              <div className="flex items-center gap-1.5 text-brass-gold">
                <Users className="h-4 w-4" />
                <span className="font-sub text-[10px] font-bold uppercase tracking-widest">
                  Team Size
                </span>
              </div>
              <div className="mt-1 font-sub text-sm font-bold text-parchment">{event.teamSize}</div>
            </div>

            <div className="rounded-[2px] border border-chalk-muted/40 bg-ring-charcoal p-3">
              <div className="flex items-center gap-1.5 text-brass-gold">
                <Clock className="h-4 w-4" />
                <span className="font-sub text-[10px] font-bold uppercase tracking-widest">
                  Duration
                </span>
              </div>
              <div className="mt-1 font-sub text-sm font-bold text-parchment">{event.duration}</div>
            </div>

            <div className="rounded-[2px] border border-chalk-muted/40 bg-ring-charcoal p-3">
              <div className="flex items-center gap-1.5 text-brass-gold">
                <Calendar className="h-4 w-4" />
                <span className="font-sub text-[10px] font-bold uppercase tracking-widest">
                  Slot
                </span>
              </div>
              <div className="mt-1 font-sub text-xs font-bold text-parchment">{event.time}</div>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-xs font-medium text-chalk-muted">
            <MapPin className="h-4 w-4 text-sarpatta-crimson" />
            <span>{event.venue}</span>
          </div>

          {/* Rules List */}
          <div className="mt-6">
            <h4 className="flex items-center gap-2 font-sub text-sm font-bold uppercase tracking-[0.2em] text-brass-gold">
              <ShieldAlert className="h-4 w-4 text-sarpatta-crimson" />
              Ring Rules & Guidelines
            </h4>
            <ul className="mt-3 space-y-2.5 border-l-2 border-sarpatta-crimson pl-4">
              {event.rules.map((rule, idx) => (
                <li key={idx} className="font-body text-sm leading-relaxed text-parchment/90">
                  <span className="mr-2 font-sub font-bold text-brass-gold">
                    0{idx + 1}.
                  </span>
                  {rule}
                </li>
              ))}
            </ul>
          </div>

          {/* Coordinator Contact */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[2px] border-2 border-dashed border-brass-gold/60 bg-ring-charcoal p-4">
            <div>
              <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.24em] text-chalk-muted">
                {event.coordinator.role}
              </span>
              <span className="block font-sub text-base font-bold text-parchment">
                {event.coordinator.name}
              </span>
            </div>
            <a
              href={`tel:${event.coordinator.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-2 rounded-[2px] border border-brass-gold/70 bg-weathered-slate px-3 py-1.5 font-sub text-xs font-bold tracking-wider text-brass-gold transition-colors hover:bg-brass-gold hover:text-ring-charcoal"
            >
              <Phone className="h-3.5 w-3.5" />
              {event.coordinator.phone}
            </a>
          </div>

          {/* Action Footer */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[2px] border-2 border-chalk-muted/50 px-5 py-3 font-sub text-sm font-bold uppercase tracking-[0.16em] text-chalk-muted transition-colors hover:border-parchment hover:text-parchment"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => onQuickRegister(event.title)}
              className="shadow-brass inline-flex items-center justify-center gap-2 rounded-[2px] border-2 border-parchment bg-sarpatta-crimson px-6 py-3 font-display text-lg uppercase tracking-[0.12em] text-parchment"
            >
              <Ticket className="h-5 w-5" />
              Register For This Bout
            </button>
          </div>
        </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
