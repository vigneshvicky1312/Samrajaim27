import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Phone,
  Printer,
  Search,
  Ticket,
} from 'lucide-react';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import { FEST_CONFIG } from '../data/festData';
import { findRegistrationsByPhone, normalizePhone } from '../utils/registrationStore';
import { downloadArenaPassPng } from '../utils/passDownloader';

export default function FindPassPage({ initialPhone = '', onBackHome, onOpenRegister }) {
  const [phoneInput, setPhoneInput] = useState(initialPhone);
  const [results, setResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    if (initialPhone && normalizePhone(initialPhone).length >= 6) {
      setResults(findRegistrationsByPhone(initialPhone));
      setHasSearched(true);
    }
  }, [initialPhone]);

  const handleSearch = (e) => {
    e.preventDefault();
    const found = findRegistrationsByPhone(phoneInput);
    setResults(found);
    setHasSearched(true);
  };

  return (
    <div className="min-h-screen bg-[#151210] pb-20 pt-8 text-parchment">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brass-gold/30 pb-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 rounded-[2px] border-2 border-chalk-muted/40 bg-weathered-slate px-4 py-2 font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment transition-colors hover:border-brass-gold hover:text-brass-gold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Arena</span>
          </button>

          <div className="flex items-center gap-3">
            <img src={samrajaimCrest} alt="SamrajAim 2k27" className="h-11 w-auto object-contain" />
            <div className="text-right">
              <span className="block font-display text-xl uppercase leading-none tracking-wider text-parchment">
                Pass Recovery
              </span>
              <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-brass-gold">
                {FEST_CONFIG.dates}
              </span>
            </div>
          </div>
        </div>

        {/* Search Card */}
        <div className="mt-10 rounded-[2px] border-2 border-brass-gold bg-weathered-slate p-6 shadow-[8px_8px_0_#000000] sm:p-8">
          <span className="font-sub text-xs font-bold uppercase tracking-[0.26em] text-brass-gold">
            Lost Your Arena Pass?
          </span>
          <h1 className="mt-1 font-display text-3xl uppercase tracking-wide text-parchment sm:text-4xl">
            Find &amp; Download Pass
          </h1>
          <p className="mt-2 font-body text-sm text-chalk-muted">
            Enter the registered mobile number of the Team Lead or any Fighter to retrieve and download your official {FEST_CONFIG.displayTitle} pass.
          </p>

          <form onSubmit={handleSearch} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brass-gold" />
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Enter registered 10-digit mobile number (e.g., 98400 12345)"
                className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal py-3 pl-10 pr-4 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="shadow-brass inline-flex items-center justify-center gap-2 rounded-[2px] border-2 border-parchment bg-sarpatta-crimson px-7 py-3 font-display text-lg uppercase tracking-[0.12em] text-parchment"
            >
              <Search className="h-5 w-5" />
              <span>Find Pass</span>
            </button>
          </form>
        </div>

        {/* Results */}
        {hasSearched && (
          <div className="mt-8 space-y-6">
            {results.length === 0 ? (
              <div className="rounded-[2px] border-2 border-chalk-muted/35 bg-weathered-slate p-8 text-center">
                <p className="font-display text-2xl uppercase tracking-wide text-parchment">
                  No Pass Found
                </p>
                <p className="mt-2 font-body text-sm text-chalk-muted">
                  We couldn’t find a registration matching <strong className="text-parchment">{phoneInput}</strong> on this device.
                </p>
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="mt-5 inline-flex items-center gap-2 rounded-[2px] border-2 border-brass-gold bg-sarpatta-crimson px-6 py-2.5 font-display text-base uppercase tracking-[0.12em] text-parchment"
                >
                  <Ticket className="h-4 w-4" />
                  Register Now
                </button>
              </div>
            ) : (
              results.map((reg) => (
                <motion.div
                  key={reg.passId}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-[2px] border-2 border-brass-gold bg-parchment text-ring-charcoal shadow-[8px_8px_0_rgba(0,0,0,0.85)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ring-charcoal bg-sarpatta-crimson px-6 py-4 text-parchment">
                    <div>
                      <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                        Verified Arena Pass
                      </span>
                      <span className="font-display text-2xl tracking-wider">#{reg.passId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {reg.checkedIn && (
                        <span className="inline-flex items-center gap-1 rounded-[2px] bg-green-700 px-2.5 py-1 font-sub text-[10px] font-bold uppercase tracking-wider text-white">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Checked In
                        </span>
                      )}
                      <span className="rounded-[2px] border border-brass-gold bg-ring-charcoal px-2.5 py-1 font-sub text-xs font-bold uppercase tracking-wider text-brass-gold">
                        ₹{reg.totalAmount} PAID
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                          Team Lead / Fighter 1
                        </span>
                        <span className="font-display text-2xl uppercase text-ring-charcoal">
                          {reg.leadName}
                        </span>
                        <span className="block text-xs font-semibold text-ring-charcoal/75">
                          {reg.phone} • {reg.email}
                        </span>
                      </div>
                      <div>
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                          Institution
                        </span>
                        <span className="block font-sub text-sm font-bold uppercase text-ring-charcoal">
                          {reg.college}
                        </span>
                        <span className="block text-xs text-ring-charcoal/70">
                          Txn: <span className="font-mono font-bold">{reg.transactionId}</span>
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 border-t border-ring-charcoal/20 pt-3">
                      <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                        Registered Bouts
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        {(reg.events || []).map((ev) => (
                          <span
                            key={ev.id}
                            className="rounded-[2px] border border-ring-charcoal bg-brass-gold px-2.5 py-0.5 font-sub text-xs font-bold uppercase text-ring-charcoal"
                          >
                            {ev.title}
                          </span>
                        ))}
                      </div>
                    </div>

                    {reg.fighters && reg.fighters.length > 0 && (
                      <div className="mt-3 border-t border-ring-charcoal/20 pt-3">
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                          Fighters ({reg.fighters.length})
                        </span>
                        <p className="mt-1 font-sub text-xs font-bold text-ring-charcoal">
                          {reg.fighters.map((f) => f.name).join(' • ')}
                        </p>
                      </div>
                    )}

                    <div className="mt-5 flex flex-wrap gap-3 border-t border-ring-charcoal/20 pt-4 print:hidden">
                      <button
                        type="button"
                        onClick={() => downloadArenaPassPng(reg, samrajaimCrest)}
                        className="inline-flex items-center gap-2 rounded-[2px] border-2 border-ring-charcoal bg-sarpatta-crimson px-5 py-2.5 font-display text-base uppercase tracking-[0.1em] text-parchment shadow-[3px_3px_0_#141210]"
                      >
                        <Download className="h-4 w-4" />
                        Download Pass (PNG)
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 rounded-[2px] border-2 border-ring-charcoal bg-brass-gold px-4 py-2.5 font-sub text-xs font-bold uppercase tracking-[0.14em] text-ring-charcoal"
                      >
                        <Printer className="h-4 w-4" />
                        Print
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
