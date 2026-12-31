import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Loader2,
  Lock,
  Plus,
  Printer,
  QrCode,
  Search,
  ShieldCheck,
  Smartphone,
  Ticket,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import samrajaimCrest from '../assets/samrajaim-crest.png';
import { EVENTS_DATA, FEST_CONFIG, FLAT_PASS_FEE, PAYMENT_CONFIG } from '../data/festData';
import {
  findDuplicateRegistration,
  normalizePhone,
  saveRegistration,
} from '../utils/registrationStore';
import { downloadArenaPassPng } from '../utils/passDownloader';

function generateBarcodeBars(seedText) {
  const base = seedText || 'SAMRAJAIM27';
  const bars = [];
  for (let i = 0; i < 42; i += 1) {
    const code = base.charCodeAt(i % base.length);
    const width = (code + i * 7) % 3 === 0 ? 4 : (code + i) % 2 === 0 ? 2 : 1;
    const isGap = (code + i * 3) % 5 === 0;
    bars.push({ width, isGap });
  }
  return bars;
}

function generateQrMatrix(seedText) {
  const size = 21;
  const grid = Array.from({ length: size }, () => Array(size).fill(false));

  const placeFinder = (r0, c0) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[r0 + r][c0 + c] = isBorder || isCenter;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, size - 7);
  placeFinder(size - 7, 0);

  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) {
    hash = (hash * 31 + seedText.charCodeAt(i)) >>> 0;
  }

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      const inTL = r < 8 && c < 8;
      const inTR = r < 8 && c >= size - 8;
      const inBL = r >= size - 8 && c < 8;
      if (inTL || inTR || inBL) continue;
      hash = (hash * 1664525 + 1013904223) >>> 0;
      grid[r][c] = (hash % 100) < 48;
    }
  }

  return grid;
}

const GATEWAYS = [
  {
    id: 'razorpay',
    label: 'Razorpay',
    sublabel: 'UPI, Cards, Wallets',
    icon: ShieldCheck,
    badge: 'RECOMMENDED',
  },
  {
    id: 'upi',
    label: 'UPI / QR',
    sublabel: 'GPay, PhonePe, Paytm',
    icon: QrCode,
    badge: 'INSTANT',
  },
  {
    id: 'card',
    label: 'Debit / Credit Card',
    sublabel: 'Visa, Mastercard, RuPay',
    icon: CreditCard,
    badge: null,
  },
  {
    id: 'netbanking',
    label: 'Net Banking',
    sublabel: 'All Indian Banks',
    icon: Building2,
    badge: null,
  },
];

const STEPS = [
  { id: 1, label: 'Registration' },
  { id: 2, label: 'Payment' },
  { id: 3, label: 'Arena Pass' },
];

export default function CheckoutPage({
  initialEventTitle,
  onBackHome,
  onOpenFindPass,
  onPaymentSuccess,
}) {
  const initialEvent = EVENTS_DATA.find((e) => e.title === initialEventTitle) || EVENTS_DATA[0];

  const [step, setStep] = useState(1);
  const [selectedEventIds, setSelectedEventIds] = useState([initialEvent.id]);
  const [formData, setFormData] = useState({
    leadName: '',
    college: '',
    department: '',
    email: '',
    phone: '',
    teamName: '',
    year: 'MBA / PG 1st Year',
  });
  const [teamMembers, setTeamMembers] = useState([]);
  const [formError, setFormError] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  // Payment state
  const [gateway, setGateway] = useState('razorpay');
  const [upiIdInput, setUpiIdInput] = useState('');
  const [utrNumber, setUtrNumber] = useState('');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
  });
  const [selectedBank, setSelectedBank] = useState(PAYMENT_CONFIG.banks[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Confirmed receipt state
  const [passId, setPassId] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [paidAt, setPaidAt] = useState('');
  const [savedRecord, setSavedRecord] = useState(null);

  const selectedEvents = useMemo(
    () => EVENTS_DATA.filter((ev) => selectedEventIds.includes(ev.id)),
    [selectedEventIds]
  );

  const minRequiredExtraMembers = useMemo(() => {
    if (selectedEvents.length === 0) return 0;
    const minTeam = Math.max(...selectedEvents.map((e) => e.minTeam || 1));
    return Math.max(0, minTeam - 1);
  }, [selectedEvents]);

  const maxAllowedExtraMembers = useMemo(() => {
    if (selectedEvents.length === 0) return 0;
    const maxTeam = Math.max(...selectedEvents.map((e) => e.maxTeam || 1));
    return Math.max(0, maxTeam - 1);
  }, [selectedEvents]);

  // Automatically sync fighter input rows to match selected ring rounds' required fighter count
  useEffect(() => {
    setTeamMembers((prev) => {
      if (prev.length < minRequiredExtraMembers) {
        const needed = minRequiredExtraMembers - prev.length;
        return [
          ...prev,
          ...Array.from({ length: needed }, () => ({ name: '', phone: '' })),
        ];
      }
      if (prev.length > maxAllowedExtraMembers) {
        return prev.slice(0, maxAllowedExtraMembers);
      }
      return prev;
    });
  }, [minRequiredExtraMembers, maxAllowedExtraMembers]);

  const subtotal = selectedEvents.length > 0 ? FLAT_PASS_FEE : 0;

  const convenienceFee = Math.round((subtotal * PAYMENT_CONFIG.convenienceFeePercent) / 100);
  const totalAmount = subtotal + convenienceFee;

  const barcodeBars = useMemo(
    () => generateBarcodeBars(`${passId}${formData.leadName}`),
    [passId, formData.leadName]
  );

  const qrMatrix = useMemo(
    () => generateQrMatrix(`${PAYMENT_CONFIG.upiId}:${totalAmount}:${formData.phone}`),
    [totalAmount, formData.phone]
  );

  const toggleEvent = (eventId) => {
    setFormError('');
    setSelectedEventIds((prev) => {
      if (prev.includes(eventId)) {
        return prev.filter((id) => id !== eventId);
      }
      return [...prev, eventId];
    });
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formError) setFormError('');
  };

  const handleAddMember = () => {
    if (teamMembers.length >= maxAllowedExtraMembers) return;
    setTeamMembers((prev) => [...prev, { name: '', phone: '' }]);
  };

  const handleMemberChange = (idx, field, value) => {
    setTeamMembers((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: value } : m))
    );
  };

  const handleRemoveMember = (idx) => {
    if (idx < minRequiredExtraMembers) return;
    setTeamMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setDuplicateWarning(null);
    if (selectedEventIds.length === 0) {
      setFormError('Select at least one bout to register.');
      return;
    }
    if (!formData.leadName.trim() || !formData.college.trim() || !formData.email.trim() || !formData.phone.trim()) {
      setFormError('Please fill in all required participant details.');
      return;
    }
    if (normalizePhone(formData.phone).length < 10) {
      setFormError('Enter a valid 10-digit mobile number.');
      return;
    }

    // Validate required fighter names for the selected ring rounds
    for (let i = 0; i < minRequiredExtraMembers; i += 1) {
      if (!teamMembers[i] || !teamMembers[i].name.trim()) {
        setFormError(
          `Selected ring rounds require at least ${minRequiredExtraMembers + 1} fighters. Please enter Fighter ${i + 2}'s name.`
        );
        return;
      }
    }

    // Check duplicate fighter names within the same registration
    const allNames = [
      formData.leadName.trim().toLowerCase(),
      ...teamMembers.map((m) => m.name.trim().toLowerCase()).filter(Boolean),
    ];
    if (new Set(allNames).size !== allNames.length) {
      setFormError('Duplicate fighter names detected in the same team. Each fighter must be unique.');
      return;
    }

    // Check duplicate fighter phone numbers within the same team
    const allPhones = [
      normalizePhone(formData.phone),
      ...teamMembers.map((m) => normalizePhone(m.phone)).filter(Boolean),
    ];
    if (new Set(allPhones).size !== allPhones.length) {
      setFormError('Duplicate mobile numbers detected among fighters in the same team.');
      return;
    }

    // Check duplicate registration against stored registrations
    const dup = findDuplicateRegistration({
      phone: formData.phone,
      email: formData.email,
      eventIds: selectedEventIds,
    });
    if (dup) {
      setDuplicateWarning(dup);
      setFormError(
        `Duplicate registration blocked: this ${dup.matchedBy} is already registered for ${dup.overlappingEvents
          .map((ev) => ev.title)
          .join(', ')} (Pass #${dup.registration.passId}).`
      );
      return;
    }

    setFormError('');
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCopyUpi = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(PAYMENT_CONFIG.upiId).catch(() => {});
    }
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const handlePayNow = (e) => {
    e.preventDefault();
    setPaymentError('');

    if (gateway === 'upi' && !upiIdInput.trim() && !utrNumber.trim()) {
      setPaymentError('Enter your UPI ID (e.g., name@okaxis) or a UTR / Transaction ID after scanning.');
      return;
    }
    if (gateway === 'card') {
      const digits = cardDetails.number.replace(/\D/g, '');
      if (digits.length < 12 || !cardDetails.name.trim() || cardDetails.expiry.length < 4 || cardDetails.cvv.length < 3) {
        setPaymentError('Please complete all card details (demo values are fine).');
        return;
      }
    }

    setIsProcessing(true);
    setTimeout(() => {
      const dupCheck = findDuplicateRegistration({
        phone: formData.phone,
        email: formData.email,
        eventIds: selectedEventIds,
      });
      if (dupCheck) {
        setIsProcessing(false);
        setPaymentError(
          `Duplicate registration detected for ${dupCheck.overlappingEvents
            .map((ev) => ev.title)
            .join(', ')}.`
        );
        return;
      }

      const newPassId = `AIM27-${Math.floor(10000 + Math.random() * 90000)}`;
      const prefixMap = {
        razorpay: 'pay_RZP',
        upi: 'UPI',
        card: 'CRD',
        netbanking: 'NB',
      };
      const newTxnId = utrNumber.trim()
        ? utrNumber.trim().toUpperCase()
        : `${prefixMap[gateway]}_${Math.floor(100000000 + Math.random() * 900000000)}`;

      const formattedPaidAt = new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

      const fightersList = [
        {
          name: formData.leadName.trim(),
          phone: formData.phone.trim(),
          role: 'Fighter 1 (Lead)',
        },
        ...teamMembers
          .filter((m) => m.name.trim())
          .map((m, idx) => ({
            name: m.name.trim(),
            phone: m.phone.trim(),
            role: `Fighter ${idx + 2}`,
          })),
      ];

      const record = saveRegistration({
        passId: newPassId,
        leadName: formData.leadName.trim(),
        teamName: formData.teamName.trim(),
        college: formData.college.trim(),
        department: formData.department.trim(),
        year: formData.year,
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        events: selectedEvents.map((ev) => ({
          id: ev.id,
          title: ev.title,
          subtitle: ev.subtitle,
          fee: ev.fee,
        })),
        fighters: fightersList,
        totalAmount,
        gateway,
        gatewayLabel: GATEWAYS.find((g) => g.id === gateway)?.label || gateway,
        transactionId: newTxnId,
        paidAt: formattedPaidAt,
        createdAt: new Date().toISOString(),
        status: 'PAID',
        checkedIn: false,
      });

      setPassId(newPassId);
      setTransactionId(newTxnId);
      setPaidAt(formattedPaidAt);
      setSavedRecord(record);
      setIsProcessing(false);
      setStep(3);
      if (onPaymentSuccess) onPaymentSuccess();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 1500);
  };

  const handleStartNew = () => {
    setStep(1);
    setTeamMembers([]);
    setUpiIdInput('');
    setUtrNumber('');
    setCardDetails({ number: '', name: '', expiry: '', cvv: '' });
    setPaymentError('');
    setFormError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeGatewayObj = GATEWAYS.find((g) => g.id === gateway);

  return (
    <div className="min-h-screen bg-[#151210] pb-20 pt-8 text-parchment">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Top Navigation Bar inside Checkout */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brass-gold/30 pb-6">
          <button
            type="button"
            onClick={step === 2 ? () => setStep(1) : onBackHome}
            className="inline-flex items-center gap-2 rounded-[2px] border-2 border-chalk-muted/40 bg-weathered-slate px-4 py-2 font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment transition-colors hover:border-brass-gold hover:text-brass-gold"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{step === 2 ? 'Edit Registration' : 'Back to Arena'}</span>
          </button>

          <div className="flex items-center gap-3">
            <img
              src={samrajaimCrest}
              alt="SamrajAim 2k27"
              className="h-11 w-auto object-contain"
            />
            <div className="text-right">
              <span className="block font-display text-xl uppercase leading-none tracking-wider text-parchment">
                Official Checkout
              </span>
              <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-brass-gold">
                {FEST_CONFIG.dates}
              </span>
            </div>
          </div>
        </div>

        {/* Step Indicator */}
        <div className="mx-auto mt-8 flex max-w-xl items-center justify-between">
          {STEPS.map((s, idx) => {
            const isCompleted = step > s.id;
            const isCurrent = step === s.id;
            return (
              <React.Fragment key={s.id}>
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-[2px] border-2 font-display text-lg transition-all ${
                      isCompleted
                        ? 'border-brass-gold bg-brass-gold text-ring-charcoal'
                        : isCurrent
                        ? 'border-parchment bg-sarpatta-crimson text-parchment shadow-[3px_3px_0_#D49B2A]'
                        : 'border-chalk-muted/40 bg-weathered-slate text-chalk-muted'
                    }`}
                  >
                    {isCompleted ? <Check className="h-5 w-5" /> : s.id}
                  </div>
                  <span
                    className={`font-sub text-[10px] font-bold uppercase tracking-[0.2em] sm:text-xs ${
                      isCurrent ? 'text-brass-gold' : isCompleted ? 'text-parchment' : 'text-chalk-muted'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`mx-2 mb-6 h-[2px] flex-1 transition-colors ${
                      step > s.id ? 'bg-brass-gold' : 'bg-chalk-muted/25'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Main Content Area */}
        <div className="mt-10">
          <AnimatePresence mode="wait">
            {/* ==================== STEP 1: REGISTRATION ==================== */}
            {step === 1 && (
              <motion.form
                key="step-1"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleProceedToPayment}
                className="grid gap-8 lg:grid-cols-12 lg:items-start"
              >
                {/* Left Column: Event Selection + Details */}
                <div className="space-y-8 lg:col-span-8">
                  {/* 1A: Multi-Event Selector */}
                  <div className="rounded-[2px] border-2 border-brass-gold/80 bg-weathered-slate p-4 shadow-[6px_6px_0_#000000] sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-brass-gold/30 pb-3">
                      <div>
                        <h2 className="font-display text-2xl uppercase tracking-wide text-brass-gold">
                          1. Select Your Bouts
                        </h2>
                        <p className="font-sub text-[11px] font-semibold uppercase tracking-wider text-chalk-muted">
                          One ₹{FLAT_PASS_FEE} Pass covers all selected bouts
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEventIds(
                              selectedEventIds.length === EVENTS_DATA.length
                                ? [EVENTS_DATA[0].id]
                                : EVENTS_DATA.map((e) => e.id)
                            )
                          }
                          className="rounded-[2px] border border-brass-gold bg-ring-charcoal px-2.5 py-1 font-sub text-[10px] font-bold uppercase tracking-wider text-brass-gold hover:bg-brass-gold hover:text-ring-charcoal"
                        >
                          {selectedEventIds.length === EVENTS_DATA.length
                            ? 'Keep 1 Bout'
                            : 'Select All 6 Bouts'}
                        </button>
                        <span className="font-sub text-xs font-bold uppercase tracking-[0.16em] text-chalk-muted">
                          {selectedEventIds.length} Selected
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {EVENTS_DATA.map((ev) => {
                        const isSelected = selectedEventIds.includes(ev.id);
                        return (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => toggleEvent(ev.id)}
                            className={`flex flex-col justify-between rounded-[2px] border-2 p-4 text-left transition-all ${
                              isSelected
                                ? 'border-brass-gold bg-[#261D17] shadow-[3px_3px_0_#D49B2A]'
                                : 'border-chalk-muted/35 bg-ring-charcoal hover:border-chalk-muted'
                            }`}
                          >
                            <div className="flex w-full items-start justify-between gap-2">
                              <div>
                                <span className="font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-brass-gold">
                                  {ev.boutNumber} • {ev.category}
                                </span>
                                <h3 className="mt-0.5 font-display text-lg uppercase leading-tight tracking-wide text-parchment">
                                  {ev.title}
                                </h3>
                                <p className="font-sub text-xs font-semibold text-chalk-muted">
                                  {ev.subtitle}
                                </p>
                              </div>
                              <div
                                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[2px] border-2 ${
                                  isSelected
                                    ? 'border-brass-gold bg-sarpatta-crimson text-parchment'
                                    : 'border-chalk-muted/50 bg-transparent'
                                }`}
                              >
                                {isSelected && <Check className="h-4 w-4" />}
                              </div>
                            </div>
                            <div className="mt-3 flex w-full items-center justify-between border-t border-chalk-muted/20 pt-2.5 text-xs">
                              <span className="font-sub uppercase tracking-wider text-chalk-muted">
                                {ev.teamSize}
                              </span>
                              <span className="font-sub text-[11px] font-bold uppercase tracking-wider text-brass-gold">
                                Included
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 1B: Participant / Team Lead Details */}
                  <div className="rounded-[2px] border-2 border-brass-gold/80 bg-weathered-slate p-4 shadow-[6px_6px_0_#000000] sm:p-6">
                    <h2 className="border-b-2 border-brass-gold/30 pb-3 font-display text-2xl uppercase tracking-wide text-brass-gold">
                      2. Fighter / Team Lead Details
                    </h2>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="leadName"
                          className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                        >
                          Full Name *
                        </label>
                        <input
                          id="leadName"
                          name="leadName"
                          type="text"
                          required
                          value={formData.leadName}
                          onChange={handleFieldChange}
                          placeholder="e.g., Kabilan Murugan"
                          className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="teamName"
                          className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                        >
                          Team Name (Optional)
                        </label>
                        <input
                          id="teamName"
                          name="teamName"
                          type="text"
                          value={formData.teamName}
                          onChange={handleFieldChange}
                          placeholder="e.g., Sarpatta Strikers"
                          className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="college"
                          className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                        >
                          College / Institution Name *
                        </label>
                        <input
                          id="college"
                          name="college"
                          type="text"
                          required
                          value={formData.college}
                          onChange={handleFieldChange}
                          placeholder="e.g., Alagappa Institute of Management"
                          className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="department"
                          className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                        >
                          Department / Stream
                        </label>
                        <input
                          id="department"
                          name="department"
                          type="text"
                          value={formData.department}
                          onChange={handleFieldChange}
                          placeholder="e.g., MBA Finance"
                          className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="year"
                          className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                        >
                          Year of Study
                        </label>
                        <select
                          id="year"
                          name="year"
                          value={formData.year}
                          onChange={handleFieldChange}
                          className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-2.5 font-body text-sm text-parchment focus:border-brass-gold focus:outline-none"
                        >
                          <option>MBA / PG 1st Year</option>
                          <option>MBA / PG 2nd Year</option>
                          <option>UG 1st Year</option>
                          <option>UG 2nd Year</option>
                          <option>UG 3rd Year</option>
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                        >
                          Email Address *
                        </label>
                        <input
                          id="email"
                          name="email"
                          type="email"
                          required
                          value={formData.email}
                          onChange={handleFieldChange}
                          placeholder="e.g., kabilan@college.edu"
                          className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="phone"
                          className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                        >
                          Mobile Number (WhatsApp) *
                        </label>
                        <input
                          id="phone"
                          name="phone"
                          type="tel"
                          required
                          value={formData.phone}
                          onChange={handleFieldChange}
                          placeholder="e.g., +91 98400 12345"
                          className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-ring-charcoal px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 1C: Team Fighters (Auto-sized by Ring Round Requirements) */}
                  {maxAllowedExtraMembers > 0 && (
                    <div className="rounded-[2px] border-2 border-brass-gold/60 bg-weathered-slate p-6 shadow-[6px_6px_0_#000000]">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brass-gold/30 pb-3">
                        <div className="flex items-center gap-2">
                          <Users className="h-5 w-5 text-brass-gold" />
                          <div>
                            <h2 className="font-display text-xl uppercase tracking-wide text-brass-gold">
                              3. Ring Fighters ({minRequiredExtraMembers + 1}–{maxAllowedExtraMembers + 1} Fighters)
                            </h2>
                            <p className="font-sub text-[11px] text-chalk-muted">
                              Fighter 1 is <strong className="text-parchment">{formData.leadName.trim() || 'Team Lead'}</strong>. Enter all required fighter names below.
                            </p>
                          </div>
                        </div>
                        {teamMembers.length < maxAllowedExtraMembers && (
                          <button
                            type="button"
                            onClick={handleAddMember}
                            className="inline-flex items-center gap-1.5 rounded-[2px] border border-brass-gold bg-ring-charcoal px-3 py-1.5 font-sub text-xs font-bold uppercase tracking-[0.14em] text-brass-gold transition-colors hover:bg-brass-gold hover:text-ring-charcoal"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add Fighter ({teamMembers.length + 1}/{maxAllowedExtraMembers + 1})
                          </button>
                        )}
                      </div>

                      <div className="mt-4 space-y-3">
                        {teamMembers.map((member, idx) => {
                          const isRequired = idx < minRequiredExtraMembers;
                          return (
                            <div
                              key={idx}
                              className="grid gap-3 rounded-[2px] border border-chalk-muted/30 bg-ring-charcoal p-3 sm:grid-cols-12 sm:items-center"
                            >
                              <div className="sm:col-span-5">
                                <input
                                  type="text"
                                  required={isRequired}
                                  value={member.name}
                                  onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                                  placeholder={`Fighter ${idx + 2} Full Name ${isRequired ? '*' : '(Optional)'}`}
                                  className="w-full rounded-[2px] border border-chalk-muted/40 bg-weathered-slate px-3 py-2 text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                                />
                              </div>
                              <div className="sm:col-span-5">
                                <input
                                  type="tel"
                                  value={member.phone}
                                  onChange={(e) => handleMemberChange(idx, 'phone', e.target.value)}
                                  placeholder="Fighter Phone (Optional)"
                                  className="w-full rounded-[2px] border border-chalk-muted/40 bg-weathered-slate px-3 py-2 text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                                />
                              </div>
                              <div className="flex items-center justify-end sm:col-span-2">
                                {isRequired ? (
                                  <span className="rounded-[2px] border border-brass-gold/40 bg-brass-gold/10 px-2 py-1 font-sub text-[10px] font-bold uppercase tracking-wider text-brass-gold">
                                    Required
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveMember(idx)}
                                    aria-label="Remove fighter"
                                    className="flex h-9 w-9 items-center justify-center rounded-[2px] border border-sarpatta-crimson/60 text-sarpatta-crimson transition-colors hover:bg-sarpatta-crimson hover:text-parchment"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right Column: Sticky Order Summary */}
                <div className="lg:sticky lg:top-24 lg:col-span-4">
                  <div className="rounded-[2px] border-2 border-brass-gold bg-parchment text-ring-charcoal shadow-[8px_8px_0_rgba(0,0,0,0.85)]">
                    <div className="border-b-2 border-ring-charcoal bg-sarpatta-crimson px-5 py-4 text-parchment">
                      <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                        Weigh-In Summary
                      </span>
                      <span className="font-display text-2xl uppercase tracking-wider">
                        Order Breakdown
                      </span>
                    </div>

                    <div className="p-5">
                      {selectedEvents.length === 0 ? (
                        <p className="py-4 text-center font-body text-sm text-ring-charcoal/70">
                          No bouts selected yet. Pick at least one event on the left.
                        </p>
                      ) : (
                        <ul className="divide-y divide-ring-charcoal/15">
                          {selectedEvents.map((ev) => (
                            <li key={ev.id} className="flex items-start justify-between gap-2 py-3">
                              <div>
                                <span className="block font-display text-base uppercase leading-tight text-ring-charcoal">
                                  {ev.title}
                                </span>
                                <span className="font-sub text-[11px] font-semibold uppercase tracking-wider text-ring-charcoal/65">
                                  {ev.subtitle}
                                </span>
                              </div>
                              <span className="font-sub text-xs font-bold uppercase tracking-wider text-sarpatta-crimson">
                                INCLUDED
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <div className="mt-4 space-y-2 border-t-2 border-ring-charcoal/20 pt-4 text-sm">
                        <div className="flex justify-between font-sub font-semibold text-ring-charcoal/80">
                          <span>All-Access Fest Pass ({selectedEvents.length} {selectedEvents.length === 1 ? 'Bout' : 'Bouts'})</span>
                          <span>₹{subtotal}</span>
                        </div>
                        <div className="flex justify-between font-sub font-semibold text-ring-charcoal/80">
                          <span>Platform Fee</span>
                          <span className="text-green-800">
                            {convenienceFee === 0 ? 'FREE' : `₹${convenienceFee}`}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between border-t border-ring-charcoal/30 pt-2">
                          <span className="font-display text-xl uppercase tracking-wide">
                            Total Payable
                          </span>
                          <span className="font-display text-3xl text-sarpatta-crimson">
                            ₹{totalAmount}
                          </span>
                        </div>
                      </div>

                      {formError && (
                        <div className="mt-4 rounded-[2px] border border-sarpatta-crimson bg-sarpatta-crimson/10 px-3 py-2.5 text-xs font-semibold text-sarpatta-crimson">
                          <div className="flex items-start gap-2">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                            <span>{formError}</span>
                          </div>
                          {duplicateWarning && onOpenFindPass && (
                            <button
                              type="button"
                              onClick={() => onOpenFindPass(formData.phone)}
                              className="mt-2 inline-flex items-center gap-1.5 rounded-[2px] border border-ring-charcoal bg-brass-gold px-2.5 py-1 font-sub text-[10px] font-bold uppercase tracking-wider text-ring-charcoal"
                            >
                              <Search className="h-3 w-3" />
                              Retrieve &amp; Download Existing Pass
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={selectedEvents.length === 0}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-[2px] border-2 border-ring-charcoal bg-sarpatta-crimson px-5 py-3.5 font-display text-xl uppercase tracking-[0.12em] text-parchment shadow-[4px_4px_0_#141210] transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <span>Proceed to Payment</span>
                        <ArrowRight className="h-5 w-5" />
                      </button>

                      <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-ring-charcoal/70">
                        <Lock className="h-3.5 w-3.5" />
                        <span>SSL Encrypted • Demo Gateway Ready</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.form>
            )}

            {/* ==================== STEP 2: PAYMENT GATEWAYS ==================== */}
            {step === 2 && (
              <motion.form
                key="step-2"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                onSubmit={handlePayNow}
                className="grid gap-8 lg:grid-cols-12 lg:items-start"
              >
                {/* Left Column: Gateway Tabs + Form */}
                <div className="space-y-6 lg:col-span-8">
                  {/* Demo Banner */}
                  <div className="flex items-start gap-3 rounded-[2px] border border-brass-gold/60 bg-brass-gold/10 px-4 py-3 text-xs text-brass-gold">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{PAYMENT_CONFIG.demoModeNote}</span>
                  </div>

                  {/* Gateway Selector Cards */}
                  <div className="rounded-[2px] border-2 border-brass-gold bg-weathered-slate p-6 shadow-[6px_6px_0_#000000]">
                    <h2 className="border-b-2 border-brass-gold/30 pb-3 font-display text-2xl uppercase tracking-wide text-brass-gold">
                      Select Payment Gateway
                    </h2>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {GATEWAYS.map((gw) => {
                        const Icon = gw.icon;
                        const active = gateway === gw.id;
                        return (
                          <button
                            key={gw.id}
                            type="button"
                            onClick={() => {
                              setGateway(gw.id);
                              setPaymentError('');
                            }}
                            className={`relative flex items-center gap-3.5 rounded-[2px] border-2 p-4 text-left transition-all ${
                              active
                                ? 'border-brass-gold bg-[#261D17] shadow-[3px_3px_0_#D49B2A]'
                                : 'border-chalk-muted/35 bg-ring-charcoal hover:border-chalk-muted'
                            }`}
                          >
                            <div
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border-2 ${
                                active
                                  ? 'border-brass-gold bg-sarpatta-crimson text-parchment'
                                  : 'border-chalk-muted/40 bg-weathered-slate text-brass-gold'
                              }`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-display text-lg uppercase leading-none tracking-wide text-parchment">
                                  {gw.label}
                                </span>
                                {gw.badge && (
                                  <span className="rounded-[2px] bg-brass-gold px-1.5 py-0.5 font-sub text-[9px] font-bold uppercase tracking-wider text-ring-charcoal">
                                    {gw.badge}
                                  </span>
                                )}
                              </div>
                              <span className="mt-1 block font-sub text-xs text-chalk-muted">
                                {gw.sublabel}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Gateway Panel */}
                    <div className="mt-6 rounded-[2px] border-2 border-chalk-muted/30 bg-ring-charcoal p-5">
                      {gateway === 'razorpay' && (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <h3 className="font-display text-xl uppercase tracking-wide text-parchment">
                                Razorpay Secure Checkout
                              </h3>
                              <p className="font-body text-xs text-chalk-muted">
                                Pay seamlessly via UPI apps, Debit/Credit Cards, Wallets, or EMI.
                              </p>
                            </div>
                            <div className="rounded-[2px] border border-brass-gold/50 bg-[#0d223f] px-3 py-1.5 font-sub text-xs font-bold tracking-wider text-[#6fb1ff]">
                              RAZORPAY • TEST
                            </div>
                          </div>

                          <div className="grid gap-3 pt-1 sm:grid-cols-3">
                            <div className="flex items-center gap-2 rounded-[2px] border border-chalk-muted/25 bg-weathered-slate px-3 py-2.5 text-xs">
                              <Smartphone className="h-4 w-4 text-brass-gold" />
                              <span>UPI / QR</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-[2px] border border-chalk-muted/25 bg-weathered-slate px-3 py-2.5 text-xs">
                              <CreditCard className="h-4 w-4 text-brass-gold" />
                              <span>All Cards</span>
                            </div>
                            <div className="flex items-center gap-2 rounded-[2px] border border-chalk-muted/25 bg-weathered-slate px-3 py-2.5 text-xs">
                              <Wallet className="h-4 w-4 text-brass-gold" />
                              <span>Wallets</span>
                            </div>
                          </div>

                          <div className="rounded-[2px] border border-dashed border-brass-gold/40 bg-weathered-slate/60 px-4 py-3 text-xs text-chalk-muted">
                            Clicking <strong className="text-parchment">Pay ₹{totalAmount}</strong> launches the simulated Razorpay confirmation and immediately generates your verified Arena Entry Pass.
                          </div>
                        </div>
                      )}

                      {gateway === 'upi' && (
                        <div className="grid gap-6 md:grid-cols-12 md:items-center">
                          {/* Generated Stylized QR */}
                          <div className="flex flex-col items-center md:col-span-5">
                            <div className="rounded-[2px] border-4 border-parchment bg-parchment p-3 shadow-[4px_4px_0_rgba(0,0,0,0.65)]">
                              <div
                                className="grid gap-0"
                                style={{
                                  gridTemplateColumns: `repeat(21, minmax(0, 1fr))`,
                                  width: '168px',
                                  height: '168px',
                                }}
                                aria-label="Demo UPI QR code"
                              >
                                {qrMatrix.flatMap((row, rIdx) =>
                                  row.map((filled, cIdx) => (
                                    <span
                                      key={`${rIdx}-${cIdx}`}
                                      className={filled ? 'bg-ring-charcoal' : 'bg-parchment'}
                                    />
                                  ))
                                )}
                              </div>
                            </div>
                            <span className="mt-2.5 font-sub text-[11px] font-bold uppercase tracking-[0.18em] text-brass-gold">
                              Scan & Pay ₹{totalAmount}
                            </span>
                            <button
                              type="button"
                              onClick={handleCopyUpi}
                              className="mt-2 inline-flex items-center gap-1.5 rounded-[2px] border border-chalk-muted/40 bg-weathered-slate px-3 py-1.5 font-mono text-xs text-parchment hover:border-brass-gold"
                            >
                              {copiedUpi ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-green-400" />
                                  Copied!
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5 text-brass-gold" />
                                  {PAYMENT_CONFIG.upiId}
                                </>
                              )}
                            </button>
                          </div>

                          {/* UPI ID / UTR Inputs */}
                          <div className="space-y-4 md:col-span-7">
                            <div>
                              <label
                                htmlFor="upiIdInput"
                                className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                              >
                                Or Pay via UPI ID
                              </label>
                              <input
                                id="upiIdInput"
                                type="text"
                                value={upiIdInput}
                                onChange={(e) => setUpiIdInput(e.target.value)}
                                placeholder="e.g., kabilan@okaxis"
                                className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-weathered-slate px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="utrNumber"
                                className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                              >
                                UTR / Transaction Ref. (After QR Scan)
                              </label>
                              <input
                                id="utrNumber"
                                type="text"
                                value={utrNumber}
                                onChange={(e) => setUtrNumber(e.target.value)}
                                placeholder="e.g., 436129874510"
                                className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-weathered-slate px-4 py-2.5 font-mono text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {gateway === 'card' && (
                        <div className="space-y-4">
                          <div>
                            <label
                              htmlFor="cardNumber"
                              className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                            >
                              Card Number
                            </label>
                            <input
                              id="cardNumber"
                              type="text"
                              inputMode="numeric"
                              value={cardDetails.number}
                              onChange={(e) =>
                                setCardDetails((prev) => ({
                                  ...prev,
                                  number: formatCardNumber(e.target.value),
                                }))
                              }
                              placeholder="4532 8910 2345 6789"
                              className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-weathered-slate px-4 py-2.5 font-mono text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="cardName"
                              className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                            >
                              Cardholder Name
                            </label>
                            <input
                              id="cardName"
                              type="text"
                              value={cardDetails.name}
                              onChange={(e) =>
                                setCardDetails((prev) => ({ ...prev, name: e.target.value }))
                              }
                              placeholder={formData.leadName || 'Name on card'}
                              className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-weathered-slate px-4 py-2.5 font-body text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="cardExpiry"
                                className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                              >
                                Expiry (MM/YY)
                              </label>
                              <input
                                id="cardExpiry"
                                type="text"
                                inputMode="numeric"
                                value={cardDetails.expiry}
                                onChange={(e) =>
                                  setCardDetails((prev) => ({
                                    ...prev,
                                    expiry: formatExpiry(e.target.value),
                                  }))
                                }
                                placeholder="08/29"
                                className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-weathered-slate px-4 py-2.5 font-mono text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="cardCvv"
                                className="mb-1.5 block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                              >
                                CVV
                              </label>
                              <input
                                id="cardCvv"
                                type="password"
                                inputMode="numeric"
                                maxLength={4}
                                value={cardDetails.cvv}
                                onChange={(e) =>
                                  setCardDetails((prev) => ({
                                    ...prev,
                                    cvv: e.target.value.replace(/\D/g, '').slice(0, 4),
                                  }))
                                }
                                placeholder="•••"
                                className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-weathered-slate px-4 py-2.5 font-mono text-sm text-parchment placeholder-chalk-muted/50 focus:border-brass-gold focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {gateway === 'netbanking' && (
                        <div className="space-y-4">
                          <label
                            htmlFor="bankSelect"
                            className="block font-sub text-xs font-bold uppercase tracking-[0.18em] text-parchment"
                          >
                            Choose Your Bank
                          </label>
                          <select
                            id="bankSelect"
                            value={selectedBank}
                            onChange={(e) => setSelectedBank(e.target.value)}
                            className="w-full rounded-[2px] border-2 border-chalk-muted/45 bg-weathered-slate px-4 py-3 font-body text-sm text-parchment focus:border-brass-gold focus:outline-none"
                          >
                            {PAYMENT_CONFIG.banks.map((bank) => (
                              <option key={bank} value={bank}>
                                {bank}
                              </option>
                            ))}
                          </select>
                          <p className="text-xs text-chalk-muted">
                            You will be redirected to the simulated <strong className="text-parchment">{selectedBank}</strong> authorization portal.
                          </p>
                        </div>
                      )}
                    </div>

                    {paymentError && (
                      <div className="mt-4 rounded-[2px] border border-sarpatta-crimson bg-sarpatta-crimson/15 px-4 py-2.5 text-xs font-semibold text-parchment">
                        {paymentError}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: Payment Summary & Pay Button */}
                <div className="lg:sticky lg:top-24 lg:col-span-4">
                  <div className="rounded-[2px] border-2 border-brass-gold bg-parchment text-ring-charcoal shadow-[8px_8px_0_rgba(0,0,0,0.85)]">
                    <div className="border-b-2 border-ring-charcoal bg-ring-charcoal px-5 py-4 text-parchment">
                      <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                        Fighter Details
                      </span>
                      <span className="block truncate font-display text-xl uppercase tracking-wide">
                        {formData.leadName}
                      </span>
                      <span className="block truncate font-sub text-xs text-chalk-muted">
                        {formData.college}
                      </span>
                    </div>

                    <div className="p-5">
                      <ul className="divide-y divide-ring-charcoal/15 text-sm">
                        {selectedEvents.map((ev) => (
                          <li key={ev.id} className="flex justify-between gap-2 py-2">
                            <span className="font-sub font-bold uppercase tracking-wide text-ring-charcoal/90">
                              {ev.title}
                            </span>
                            <span className="font-sub text-xs font-bold uppercase text-sarpatta-crimson">
                              INCLUDED
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 flex items-baseline justify-between border-t-2 border-ring-charcoal/30 pt-3">
                        <span className="font-display text-xl uppercase">Amount Due</span>
                        <span className="font-display text-3xl text-sarpatta-crimson">
                          ₹{totalAmount}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between rounded-[2px] border border-ring-charcoal/20 bg-[#E5D8BE] px-3 py-2 text-xs">
                        <span className="font-sub font-bold uppercase tracking-wider text-ring-charcoal/70">
                          Gateway
                        </span>
                        <span className="font-sub font-bold text-ring-charcoal">
                          {activeGatewayObj?.label}
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={isProcessing}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-[2px] border-2 border-ring-charcoal bg-sarpatta-crimson px-5 py-3.5 font-display text-xl uppercase tracking-[0.12em] text-parchment shadow-[4px_4px_0_#141210] transition-transform hover:-translate-y-0.5 disabled:cursor-wait disabled:opacity-80"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-4 w-4" />
                            <span>Pay ₹{totalAmount}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        disabled={isProcessing}
                        className="mt-3 w-full py-2 font-sub text-xs font-bold uppercase tracking-[0.16em] text-ring-charcoal/70 hover:text-sarpatta-crimson"
                      >
                        ← Back to Edit Details
                      </button>
                    </div>
                  </div>
                </div>
              </motion.form>
            )}

            {/* ==================== STEP 3: CONFIRMED ARENA PASS ==================== */}
            {step === 3 && (
              <motion.div
                key="step-3"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="mx-auto max-w-2xl"
              >
                <div className="mb-6 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full border-2 border-brass-gold bg-sarpatta-crimson text-parchment shadow-[0_0_24px_rgba(212,155,42,0.35)]">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h2 className="font-display text-4xl uppercase leading-none tracking-wide text-parchment sm:text-5xl">
                    Payment <span className="text-brass-gold">Confirmed</span>
                  </h2>
                  <p className="mt-2 font-body text-sm text-chalk-muted">
                    Your SamrajAim 2k27 Arena Entry Pass is ready. Show this digital stub at the registration desk.
                  </p>
                </div>

                {/* Printable Perforated Arena Ticket */}
                <div className="relative overflow-hidden rounded-[2px] border-2 border-brass-gold bg-parchment text-ring-charcoal shadow-[6px_6px_0_rgba(0,0,0,0.85)] sm:shadow-[10px_10px_0_rgba(0,0,0,0.85)]">
                  {/* Top Header */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ring-charcoal bg-sarpatta-crimson px-6 py-4 text-parchment">
                    <div>
                      <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-brass-gold">
                        Official Paid Entry Pass
                      </span>
                      <span className="font-display text-3xl leading-none tracking-wider">
                        {FEST_CONFIG.name}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block font-tamil text-sm font-bold text-brass-gold">
                        {FEST_CONFIG.taglineTamil}
                      </span>
                      <span className="font-mono text-xs font-bold tracking-widest">
                        #{passId}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="relative overflow-hidden px-6 py-6">
                    <img
                      src={samrajaimCrest}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-8 -bottom-4 w-56 select-none opacity-[0.13] mix-blend-multiply"
                    />

                    <div className="relative grid gap-4 sm:grid-cols-2">
                      <div>
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                          Team Lead / Fighter
                        </span>
                        <span className="block font-display text-2xl uppercase text-ring-charcoal">
                          {formData.leadName}
                        </span>
                        {formData.teamName && (
                          <span className="font-sub text-xs font-bold uppercase text-sarpatta-crimson">
                            Team: {formData.teamName}
                          </span>
                        )}
                      </div>
                      <div>
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                          Institution
                        </span>
                        <span className="block font-sub text-sm font-bold uppercase text-ring-charcoal">
                          {formData.college}
                        </span>
                        <span className="block text-xs text-ring-charcoal/70">
                          {formData.year} {formData.department ? `• ${formData.department}` : ''}
                        </span>
                      </div>
                    </div>

                    <div className="relative mt-5 border-t border-ring-charcoal/20 pt-4">
                      <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                        Registered Bouts ({selectedEvents.length})
                      </span>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedEvents.map((ev) => (
                          <span
                            key={ev.id}
                            className="rounded-[2px] border border-ring-charcoal bg-brass-gold px-2.5 py-1 font-sub text-xs font-bold uppercase tracking-wider text-ring-charcoal"
                          >
                            {ev.title}
                          </span>
                        ))}
                      </div>
                    </div>

                    {teamMembers.filter((m) => m.name.trim()).length > 0 && (
                      <div className="relative mt-4 border-t border-ring-charcoal/20 pt-3">
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.2em] text-ring-charcoal/60">
                          Registered Fighters
                        </span>
                        <p className="mt-1 font-sub text-xs font-bold text-ring-charcoal">
                          {[formData.leadName.trim(), ...teamMembers.filter((m) => m.name.trim()).map((m) => m.name.trim())].join(' • ')}
                        </p>
                      </div>
                    )}

                    <div className="relative mt-5 grid grid-cols-2 gap-3 border-t border-ring-charcoal/20 pt-4 text-xs sm:grid-cols-3">
                      <div>
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.18em] text-ring-charcoal/60">
                          Amount Paid
                        </span>
                        <span className="font-display text-xl text-sarpatta-crimson">
                          ₹{totalAmount}
                        </span>
                      </div>
                      <div>
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.18em] text-ring-charcoal/60">
                          Transaction ID
                        </span>
                        <span className="block truncate font-mono font-bold text-ring-charcoal">
                          {transactionId}
                        </span>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.18em] text-ring-charcoal/60">
                          Paid On
                        </span>
                        <span className="font-sub font-bold text-ring-charcoal">{paidAt}</span>
                      </div>
                    </div>

                    {/* Paid Stamp */}
                    <motion.div
                      initial={{ scale: 1.8, rotate: -26, opacity: 0 }}
                      animate={{ scale: 1, rotate: -12, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.15 }}
                      className="pointer-events-none absolute right-5 top-12 rounded-[2px] border-4 border-green-800 bg-parchment/90 px-3 py-1.5 text-center text-green-800"
                    >
                      <span className="block font-display text-2xl uppercase leading-none tracking-wider">
                        PAID
                      </span>
                      <span className="block font-sub text-[9px] font-bold uppercase tracking-[0.22em]">
                        {activeGatewayObj?.label}
                      </span>
                    </motion.div>
                  </div>

                  {/* Tear Line */}
                  <div className="relative flex items-center">
                    <div className="absolute -left-3.5 h-7 w-7 rounded-full border-2 border-brass-gold bg-[#151210]" />
                    <div className="w-full border-t-2 border-dashed border-ring-charcoal/60" />
                    <div className="absolute -right-3.5 h-7 w-7 rounded-full border-2 border-brass-gold bg-[#151210]" />
                  </div>

                  {/* Barcode Stub */}
                  <div className="flex flex-col items-center justify-between gap-4 bg-[#E5D8BE] px-6 py-5 sm:flex-row">
                    <div>
                      <span className="block font-sub text-[10px] font-bold uppercase tracking-[0.22em] text-ring-charcoal/70">
                        Venue: {FEST_CONFIG.venue}
                      </span>
                      <span className="font-sub text-xs font-bold tracking-[0.2em] text-ring-charcoal">
                        {FEST_CONFIG.dates}
                      </span>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="flex h-11 items-stretch gap-[2px]" aria-hidden="true">
                        {barcodeBars.map((bar, idx) => (
                          <span
                            key={idx}
                            style={{ width: `${bar.width}px` }}
                            className={bar.isGap ? 'bg-transparent' : 'bg-ring-charcoal'}
                          />
                        ))}
                      </div>
                      <span className="mt-1 font-mono text-[10px] font-bold tracking-[0.22em] text-ring-charcoal">
                        {passId}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3 print:hidden">
                  <button
                    type="button"
                    onClick={() => savedRecord && downloadArenaPassPng(savedRecord, samrajaimCrest)}
                    className="shadow-brass inline-flex items-center gap-2 rounded-[2px] border-2 border-parchment bg-sarpatta-crimson px-6 py-3 font-display text-lg uppercase tracking-[0.12em] text-parchment"
                  >
                    <Download className="h-5 w-5" />
                    Download Pass (PNG)
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 rounded-[2px] border-2 border-brass-gold bg-weathered-slate px-5 py-3 font-sub text-xs font-bold uppercase tracking-[0.16em] text-brass-gold hover:bg-brass-gold hover:text-ring-charcoal"
                  >
                    <Printer className="h-4 w-4" />
                    Print / Save PDF
                  </button>
                  <button
                    type="button"
                    onClick={handleStartNew}
                    className="inline-flex items-center gap-2 rounded-[2px] border-2 border-chalk-muted/40 px-5 py-3 font-sub text-xs font-bold uppercase tracking-[0.16em] text-parchment hover:border-brass-gold"
                  >
                    <Ticket className="h-4 w-4" />
                    Register Another Team
                  </button>
                  <button
                    type="button"
                    onClick={onBackHome}
                    className="inline-flex items-center gap-2 rounded-[2px] border-2 border-chalk-muted/40 px-5 py-3 font-sub text-xs font-bold uppercase tracking-[0.16em] text-chalk-muted hover:border-brass-gold hover:text-parchment"
                  >
                    Back to Home
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
