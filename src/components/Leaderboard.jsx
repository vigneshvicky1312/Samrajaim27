import React, { useEffect, useState } from 'react';
import { Award, Flame, Trophy } from 'lucide-react';
import { LEADERBOARD_DATA } from '../data/festData';

export default function Leaderboard() {
  const [animateBars, setAnimateBars] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimateBars(true), 250);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section
      id="standings"
      className="relative border-y-2 border-brass-gold/30 bg-ring-charcoal py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-sub text-xs font-bold uppercase tracking-[0.28em] text-brass-gold">
              Overall Championship Race
            </span>
            <h2 className="mt-2 font-display text-5xl uppercase leading-none tracking-wide text-parchment sm:text-6xl">
              Parambarai <span className="text-sarpatta-crimson">Standings</span>
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-[2px] border-2 border-brass-gold bg-weathered-slate px-3.5 py-2 font-sub text-xs font-bold uppercase tracking-[0.2em] text-brass-gold">
            <Flame className="h-4 w-4 text-sarpatta-crimson" />
            Live Chalkboard Tally
          </div>
        </div>

        {/* Chalkboard Marquee Container */}
        <div className="chalkboard-bg mt-10 rounded-[2px] border-4 border-brass-gold p-4 shadow-[8px_8px_0_rgba(0,0,0,0.8)] sm:p-8">
          {/* Board Header Strip */}
          <div className="mb-6 flex items-center justify-between border-b-2 border-dashed border-parchment/25 pb-3 font-sub text-[11px] font-bold uppercase tracking-[0.24em] text-chalk-muted">
            <span>Rank / Clan House</span>
            <span>Wins • Points</span>
          </div>

          <div className="space-y-5">
            {LEADERBOARD_DATA.map((entry) => {
              const pct = Math.round((entry.points / entry.maxPoints) * 100);
              const isLeader = entry.rank === 1;

              return (
                <div
                  key={entry.house}
                  className={`rounded-[2px] border-2 p-4 transition-colors sm:p-5 ${
                    isLeader
                      ? 'border-brass-gold bg-sarpatta-crimson/20'
                      : 'border-parchment/20 bg-ring-charcoal/60 hover:border-brass-gold/60'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 font-display text-2xl leading-none ${
                          isLeader
                            ? 'border-parchment bg-brass-gold text-ring-charcoal'
                            : 'border-brass-gold/60 bg-weathered-slate text-brass-gold'
                        }`}
                      >
                        {entry.rank}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-xl uppercase tracking-wide text-parchment sm:text-2xl">
                            {entry.house}
                          </h3>
                          {isLeader && (
                            <Trophy className="h-5 w-5 shrink-0 text-brass-gold" />
                          )}
                        </div>
                        <p className="font-body text-xs italic text-chalk-muted">
                          “{entry.motto}”
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 pl-15 sm:pl-0">
                      <span className="inline-flex items-center gap-1 rounded-[2px] border border-chalk-muted/40 bg-weathered-slate px-2.5 py-1 font-sub text-xs font-bold uppercase tracking-wider text-parchment">
                        <Award className="h-3.5 w-3.5 text-brass-gold" />
                        {entry.wins} KO Wins
                      </span>
                      <div className="text-right">
                        <div className="font-display text-3xl leading-none text-brass-gold">
                          {entry.points}
                        </div>
                        <div className="font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-chalk-muted">
                          PTS
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Animated Brass Progress Bar */}
                  <div className="mt-4 h-3 w-full overflow-hidden rounded-[2px] border border-parchment/25 bg-ring-charcoal">
                    <div
                      className={`h-full transition-all duration-1000 ease-out ${
                        isLeader
                          ? 'bg-gradient-to-r from-sarpatta-crimson via-brass-gold to-brass-gold'
                          : 'bg-brass-gold'
                      }`}
                      style={{ width: animateBars ? `${pct}%` : '0%' }}
                      role="progressbar"
                      aria-valuenow={entry.points}
                      aria-valuemin={0}
                      aria-valuemax={entry.maxPoints}
                      aria-label={`${entry.house} points`}
                    />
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
