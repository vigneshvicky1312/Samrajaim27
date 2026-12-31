const STORAGE_KEY = 'samrajaim27_registrations_v1';

export function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length > 10) {
    return digits.slice(-10);
  }
  return digits;
}

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function getRegistrations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeRegistrations(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

export function findDuplicateRegistration({ phone, email, eventIds }) {
  const normPhone = normalizePhone(phone);
  const normEmail = normalizeEmail(email);
  const existing = getRegistrations().filter((r) => r.status !== 'CANCELLED');

  for (const reg of existing) {
    const phoneMatch = normPhone && normalizePhone(reg.phone) === normPhone;
    const emailMatch = normEmail && normalizeEmail(reg.email) === normEmail;
    if (!phoneMatch && !emailMatch) continue;

    const overlappingEvents = (reg.events || []).filter((ev) => eventIds.includes(ev.id));
    if (overlappingEvents.length > 0) {
      return {
        registration: reg,
        matchedBy: phoneMatch ? 'mobile number' : 'email address',
        overlappingEvents,
      };
    }
  }
  return null;
}

export function findRegistrationsByPhone(phoneQuery) {
  const norm = normalizePhone(phoneQuery);
  if (norm.length < 6) return [];
  return getRegistrations().filter((reg) => {
    if (normalizePhone(reg.phone) === norm) return true;
    return (reg.fighters || []).some((f) => normalizePhone(f.phone) === norm);
  });
}

export function saveRegistration(record) {
  const list = getRegistrations();
  const next = [record, ...list];
  writeRegistrations(next);
  return record;
}

export function toggleCheckIn(passId) {
  const list = getRegistrations();
  const next = list.map((reg) =>
    reg.passId === passId
      ? {
          ...reg,
          checkedIn: !reg.checkedIn,
          checkedInAt: !reg.checkedIn ? new Date().toISOString() : null,
        }
      : reg
  );
  writeRegistrations(next);
  return next;
}

export function deleteRegistration(passId) {
  const list = getRegistrations().filter((reg) => reg.passId !== passId);
  writeRegistrations(list);
  return list;
}

export function clearAllRegistrations() {
  localStorage.removeItem(STORAGE_KEY);
  return [];
}

export function exportRegistrationsCsv(records) {
  const headers = [
    'Pass ID',
    'Lead Name',
    'Team Name',
    'College',
    'Department',
    'Year',
    'Email',
    'Mobile',
    'Bouts',
    'Fighters',
    'Amount (INR)',
    'Gateway',
    'Transaction ID',
    'Checked In',
    'Registered At',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) => [
    r.passId,
    r.leadName,
    r.teamName || '',
    r.college,
    r.department || '',
    r.year || '',
    r.email,
    r.phone,
    (r.events || []).map((e) => e.title).join(' | '),
    (r.fighters || []).map((f) => f.name).filter(Boolean).join(' | '),
    r.totalAmount,
    r.gatewayLabel || r.gateway || '',
    r.transactionId,
    r.checkedIn ? 'YES' : 'NO',
    r.paidAt || r.createdAt || '',
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsv).join(','))
    .join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `SamrajAim2k27-Registrations-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
