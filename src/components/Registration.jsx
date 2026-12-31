import React from 'react';
import { ArrowRight, CreditCard, QrCode, Search, ShieldCheck, Ticket } from 'lucide-react';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import { FEST_CONFIG, EVENTS_DATA, FLAT_PASS_FEE } from '../data/festData';

export default function Registration({ selectedEvent, onOpenCheckout, onOpenFindPass }) {
  return (
    <section id="register" className="relative overflow-hidden bg-[#181512] py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2px] border-2 border-brass-gold bg-weathered-slate p-8 shadow-[10px_10px_0_rgba(0,0,0,0.85)] sm:p-12">
          {/* Subtle Background Crest */}
          <img
            src={samrajaimCrest}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-14 top-1/2 hidden w-[360px] -translate-y-1/2 select-none opacity-[0.08] lg:block"
          />

          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="font-sub text-xs font-bold uppercase tracking-[0.3em] text-brass-gold">
                One Pass • All 6 Events • ₹{FLAT_PASS_FEE} Flat
              </span>
              <h2 className="mt-2 font-display text-4xl uppercase leading-none tracking-wide text-parchment sm:text-6xl">
                Register &amp; <span className="text-sarpatta-crimson">Claim Your Pass</span>
              </h2>
              <p className="mt-4 max-w-xl font-body text-sm leading-relaxed text-chalk-muted sm:text-base">
                Pay once (<strong className="text-brass-gold">₹{FLAT_PASS_FEE} flat</strong>) and
                participate in <strong className="text-parchment">all 6 bouts</strong>. Add your
                fighters, pay via{' '}
                <strong className="text-parchment">Razorpay, UPI / QR, Cards, or Net Banking</strong>,
                and download your official {FEST_CONFIG.displayTitle} Arena Entry Pass.
              </p>

              {/* Included Bouts Grid */}
              <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {EVENTS_DATA.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onOpenCheckout(ev.title)}
                    className={`rounded-[2px] border px-3 py-2 text-left transition-all hover:border-brass-gold ${
                      selectedEvent === ev.title
                        ? 'border-brass-gold bg-[#261D17]'
                        : 'border-chalk-muted/30 bg-ring-charcoal'
                    }`}
                  >
                    <span className="block truncate font-sub text-[10px] font-bold uppercase tracking-wider text-parchment">
                      {ev.subtitle}
                    </span>
                    <span className="font-sub text-[11px] font-bold uppercase tracking-wider text-brass-gold">
                      Included in ₹{FLAT_PASS_FEE}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:items-end">
              <button
                type="button"
                onClick={() => onOpenCheckout(selectedEvent || EVENTS_DATA[0].title)}
                className="shadow-brass inline-flex w-full items-center justify-center gap-3 rounded-[2px] border-2 border-parchment bg-sarpatta-crimson px-8 py-4 font-display text-2xl uppercase tracking-[0.12em] text-parchment transition-transform hover:-translate-y-0.5 sm:w-auto"
              >
                <Ticket className="h-6 w-6" />
                <span>Start Registration</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={onOpenFindPass}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[2px] border-2 border-brass-gold bg-ring-charcoal px-6 py-3 font-sub text-xs font-bold uppercase tracking-[0.16em] text-brass-gold transition-colors hover:bg-brass-gold hover:text-ring-charcoal sm:w-auto"
              >
                <Search className="h-4 w-4" />
                <span>Already Registered? Find / Download Pass</span>
              </button>

              <div className="flex flex-wrap items-center gap-4 text-xs font-sub font-bold uppercase tracking-[0.14em] text-chalk-muted">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-brass-gold" />
                  Razorpay
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <QrCode className="h-4 w-4 text-brass-gold" />
                  UPI / QR
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="h-4 w-4 text-brass-gold" />
                  Cards &amp; Net Banking
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
