import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  IndianRupee,
  Lock,
  LogOut,
  Search,
  ShieldCheck,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import { EVENTS_DATA, FEST_CONFIG } from '../data/festData';
import {
  clearAllRegistrations,
  deleteRegistration,
  exportRegistrationsCsv,
  getRegistrations,
  toggleCheckIn,
} from '../utils/registrationStore';
import { downloadArenaPassPng } from '../utils/passDownloader';

const ADMIN_PASSCODE = 'SAMRAJAIM2027';

export default function AdminPage({ onBackHome }) {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => sessionStorage.getItem('samrajaim_admin_auth') === '1'
  );
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [registrations, setRegistrations] = useState(() => getRegistrations());
  const [searchQuery, setSearchQuery] = useState('');
  const [eventFilter, setEventFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const handleLogin = (e) => {
    e.preventDefault();
    if (passcodeInput.trim().toUpperCase() === ADMIN_PASSCODE) {
      sessionStorage.setItem('samrajaim_admin_auth', '1');
      setIsAuthenticated(true);
      setAuthError('');
      setRegistrations(getRegistrations());
    } else {
      setAuthError('Invalid admin passcode.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('samrajaim_admin_auth');
    setIsAuthenticated(false);
    setPasscodeInput('');
  };

  const handleToggleCheckIn = (passId) => {
    const next = toggleCheckIn(passId);
    setRegistrations(next);
  };

  const handleDelete = (passId) => {
    if (window.confirm(`Delete registration #${passId}? This cannot be undone.`)) {
      const next = deleteRegistration(passId);
      setRegistrations(next);
    }
  };

  const handleClearAll = () => {
    if (
      window.confirm(
        'Clear ALL stored registrations from this browser? Make sure you exported CSV first.'
      )
    ) {
      setRegistrations(clearAllRegistrations());
    }
  };

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return registrations.filter((reg) => {
      if (eventFilter !== 'ALL') {
        const hasEv = (reg.events || []).some((e) => e.id === eventFilter);
        if (!hasEv) return false;
      }
      if (statusFilter === 'CHECKED_IN' && !reg.checkedIn) return false;
      if (statusFilter === 'PENDING_CHECKIN' && reg.checkedIn) return false;

      if (!q) return true;
      const haystack = [
        reg.passId,
        reg.leadName,
        reg.teamName,
        reg.college,
        reg.phone,
        reg.email,
        reg.transactionId,
        ...(reg.fighters || []).map((f) => f.name),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [registrations, searchQuery, eventFilter, statusFilter]);

  const stats = useMemo(() => {
    const totalRegs = registrations.length;
    const totalFighters = registrations.reduce(
      (sum, r) => sum + ((r.fighters && r.fighters.length) || 1),
      0
    );
    const totalRevenue = registrations.reduce((sum, r) => sum + (r.totalAmount || 0), 0);
    const checkedInCount = registrations.filter((r) => r.checkedIn).length;
    return { totalRegs, totalFighters, totalRevenue, checkedInCount };
  }, [registrations]);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#151210] px-4 py-12 text-parchment">
        <div className="w-full max-w-md rounded-[2px] border-2 border-brass-gold bg-weathered-slate p-8 shadow-[10px_10px_0_#000000]">
          <div className="flex items-center justify-between border-b border-brass-gold/30 pb-4">
            <div className="flex items-center gap-3">
              <img src={samrajaimCrest} alt="SamrajAim 2k27" className="h-10 w-auto object-contain" />
              <div>
                <h1 className="font-display text-2xl uppercase tracking-wide text-parchment">
                  Admin Corner
                </h1>
                <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-brass-gold">
                  {FEST_CONFIG.displayTitle}
                </span>
              </div>
            </div>
            <Lock className="h-5 w-5 text-brass-gold" />
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="adminPasscode"
                className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.2em] text-parchment"
              >
                Coordinator Passcode
              </label>
              <input
                id="adminPasscode"
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => {
                  setPasscodeInput(e.target.value);
                  setAuthError('');
                }}
                placeholder="Enter passcode"
                className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-3 font-mono text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
              />
            </div>

            {authError && (
              <p className="text-xs font-semibold text-sarpatta-crimson">{authError}</p>
            )}

            <button
              type="submit"
              className="shadow-brass w-full rounded-[2px] border-2 border-parchment bg-sarpatta-crimson py-3 font-display text-lg uppercase tracking-[0.12em] text-parchment"
            >
              Unlock Dashboard
            </button>

            <p className="text-center font-mono text-[11px] text-chalk-muted">
              Demo Passcode: <span className="text-brass-gold">{ADMIN_PASSCODE}</span>
            </p>
          </form>

          <button
            type="button"
            onClick={onBackHome}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 font-sub text-xs font-bold uppercase tracking-[0.16em] text-chalk-muted hover:text-brass-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Fest Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151210] pb-20 pt-8 text-parchment">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brass-gold/30 pb-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 rounded-[2px] border-2 border-chalk-muted/40 bg-weathered-slate px-4 py-2 font-sub text-xs font-bold uppercase tracking-[0.16em] text-parchment hover:border-brass-gold hover:text-brass-gold"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Fest Home</span>
            </button>
            <div>
              <h1 className="font-display text-3xl uppercase leading-none tracking-wide text-parchment">
                Registration <span className="text-brass-gold">Admin Desk</span>
              </h1>
              <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-chalk-muted">
                {FEST_CONFIG.institute} • {FEST_CONFIG.dates}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportRegistrationsCsv(filtered)}
              disabled={filtered.length === 0}
              className="inline-flex items-center gap-2 rounded-[2px] border-2 border-brass-gold bg-weathered-slate px-4 py-2 font-sub text-xs font-bold uppercase tracking-[0.14em] text-brass-gold hover:bg-brass-gold hover:text-ring-charcoal disabled:opacity-40"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export CSV ({filtered.length})
            </button>
            <button
              type="button"
              onClick={handleClearAll}
              disabled={registrations.length === 0}
              className="inline-flex items-center gap-1.5 rounded-[2px] border-2 border-sarpatta-crimson/60 px-3 py-2 font-sub text-xs font-bold uppercase tracking-[0.14em] text-sarpatta-crimson hover:bg-sarpatta-crimson hover:text-parchment disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear All
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-[2px] border-2 border-chalk-muted/40 px-3 py-2 font-sub text-xs font-bold uppercase tracking-[0.14em] text-chalk-muted hover:border-brass-gold hover:text-parchment"
            >
              <LogOut className="h-3.5 w-3.5" />
              Lock
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate p-5 shadow-[4px_4px_0_#000000]">
            <div className="flex items-center justify-between text-brass-gold">
              <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em]">
                Total Passes
              </span>
              <Ticket className="h-4 w-4" />
            </div>
            <div className="mt-2 font-display text-4xl text-parchment">{stats.totalRegs}</div>
          </div>

          <div className="rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate p-5 shadow-[4px_4px_0_#000000]">
            <div className="flex items-center justify-between text-brass-gold">
              <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em]">
                Total Fighters
              </span>
              <Users className="h-4 w-4" />
            </div>
            <div className="mt-2 font-display text-4xl text-parchment">{stats.totalFighters}</div>
          </div>

          <div className="rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate p-5 shadow-[4px_4px_0_#000000]">
            <div className="flex items-center justify-between text-brass-gold">
              <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em]">
                Total Revenue
              </span>
              <IndianRupee className="h-4 w-4" />
            </div>
            <div className="mt-2 font-display text-4xl text-brass-gold">₹{stats.totalRevenue}</div>
          </div>

          <div className="rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate p-5 shadow-[4px_4px_0_#000000]">
            <div className="flex items-center justify-between text-brass-gold">
              <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em]">
                Checked In
              </span>
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="mt-2 font-display text-4xl text-green-400">
              {stats.checkedInCount}
              <span className="text-lg text-chalk-muted"> / {stats.totalRegs}</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-8 grid gap-3 rounded-[2px] border-2 border-chalk-muted/30 bg-weathered-slate p-4 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brass-gold" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Pass ID, Fighter Name, College, Mobile, Txn ID..."
              className="w-full rounded-[2px] border border-chalk-muted/45 bg-ring-charcoal py-2.5 pl-10 pr-4 text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={eventFilter}
              onChange={(e) => setEventFilter(e.target.value)}
              className="w-full rounded-[2px] border border-chalk-muted/45 bg-ring-charcoal px-3 py-2.5 text-sm text-parchment focus:border-brass-gold focus:outline-none"
            >
              <option value="ALL">All Bouts</option>
              {EVENTS_DATA.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full rounded-[2px] border border-chalk-muted/45 bg-ring-charcoal px-3 py-2.5 text-sm text-parchment focus:border-brass-gold focus:outline-none"
            >
              <option value="ALL">All Gate Status</option>
              <option value="CHECKED_IN">Checked In</option>
              <option value="PENDING_CHECKIN">Pending Check-In</option>
            </select>
          </div>
        </div>

        {/* Registrations Table */}
        <div className="mt-6 overflow-x-auto rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate shadow-[6px_6px_0_#000000]">
          {filtered.length === 0 ? (
            <div className="p-12 text-center">
              <p className="font-display text-2xl uppercase tracking-wide text-parchment">
                No Registrations Found
              </p>
              <p className="mt-2 font-body text-sm text-chalk-muted">
                {registrations.length === 0
                  ? 'Registrations completed on the checkout page will appear here automatically.'
                  : 'Try clearing your search or bout filters.'}
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[920px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b-2 border-brass-gold/50 bg-ring-charcoal font-sub text-[11px] font-bold uppercase tracking-[0.18em] text-brass-gold">
                  <th className="px-4 py-3.5">Pass ID</th>
                  <th className="px-4 py-3.5">Lead &amp; College</th>
                  <th className="px-4 py-3.5">Fighters</th>
                  <th className="px-4 py-3.5">Bouts</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Gate</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-chalk-muted/20">
                {filtered.map((reg) => (
                  <tr key={reg.passId} className="hover:bg-ring-charcoal/50">
                    <td className="px-4 py-4 align-top">
                      <span className="font-mono text-xs font-bold text-brass-gold">
                        #{reg.passId}
                      </span>
                      <span className="mt-1 block text-[11px] text-chalk-muted">
                        {reg.paidAt}
                      </span>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="font-sub font-bold uppercase text-parchment">
                        {reg.leadName}
                      </div>
                      <div className="text-xs text-chalk-muted">{reg.college}</div>
                      <div className="mt-1 font-mono text-[11px] text-parchment/80">
                        {reg.phone}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="space-y-0.5 text-xs">
                        {(reg.fighters || []).map((f, idx) => (
                          <div key={idx} className="text-parchment/90">
                            <span className="font-bold text-brass-gold">{idx + 1}.</span> {f.name}
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="flex flex-wrap gap-1">
                        {(reg.events || []).map((ev) => (
                          <span
                            key={ev.id}
                            className="rounded-[2px] border border-brass-gold/40 bg-ring-charcoal px-2 py-0.5 font-sub text-[10px] font-bold uppercase text-parchment"
                          >
                            {ev.title}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <div className="font-display text-lg text-brass-gold">
                        ₹{reg.totalAmount}
                      </div>
                      <div className="font-mono text-[10px] text-chalk-muted">
                        {reg.gatewayLabel} • {reg.transactionId}
                      </div>
                    </td>

                    <td className="px-4 py-4 align-top">
                      <button
                        type="button"
                        onClick={() => handleToggleCheckIn(reg.passId)}
                        className={`inline-flex items-center gap-1 rounded-[2px] border px-2.5 py-1 font-sub text-[10px] font-bold uppercase tracking-wider transition-colors ${
                          reg.checkedIn
                            ? 'border-green-500 bg-green-900/40 text-green-300'
                            : 'border-chalk-muted/40 bg-ring-charcoal text-chalk-muted hover:border-brass-gold hover:text-brass-gold'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {reg.checkedIn ? 'Checked In' : 'Check In'}
                      </button>
                    </td>

                    <td className="px-4 py-4 text-right align-top">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => downloadArenaPassPng(reg, samrajaimCrest)}
                          title="Download Pass PNG"
                          className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-brass-gold/50 bg-ring-charcoal text-brass-gold hover:bg-brass-gold hover:text-ring-charcoal"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(reg.passId)}
                          title="Delete Registration"
                          className="flex h-8 w-8 items-center justify-center rounded-[2px] border border-sarpatta-crimson/50 bg-ring-charcoal text-sarpatta-crimson hover:bg-sarpatta-crimson hover:text-parchment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
