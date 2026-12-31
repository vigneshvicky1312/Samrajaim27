import React from 'react';

const ITEMS = [
  'ALAGAPPA INSTITUTE OF MANAGEMENT',
  'SAMRAJAIM 2K27',
  'NATIONAL LEVEL MANAGEMENT MEET',
  '6 BOUTS',
  '1 CHAMPIONSHIP TROPHY',
  'ஆட்டம் ஆரம்பம்',
  'வாகை சூடு!',
  'மோதுங்க!',
];

function MarqueeGroup({ suffix }) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={suffix === 'clone'}>
      {ITEMS.map((text, idx) => {
        const isTamil = /[\u0B80-\u0BFF]/.test(text);
        return (
          <span key={`${suffix}-${idx}`} className="inline-flex items-center">
            <span
              className={`px-6 text-sm font-bold uppercase tracking-[0.2em] text-parchment sm:text-base ${
                isTamil ? 'font-tamil tracking-wider text-brass-gold' : 'font-sub'
              }`}
            >
              {text}
            </span>
            <span className="h-2 w-2 rotate-45 bg-brass-gold" aria-hidden="true" />
          </span>
        );
      })}
    </div>
  );
}

export default function MarqueeTicker() {
  return (
    <div
      className="relative z-20 overflow-hidden border-y-2 border-brass-gold bg-sarpatta-crimson py-3 shadow-[0_6px_0_rgba(0,0,0,0.45)]"
      aria-label="Festival highlights ticker"
    >
      <div className="animate-marquee">
        <MarqueeGroup suffix="a" />
        <MarqueeGroup suffix="clone" />
      </div>
    </div>
  );
}
