import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool, testDbConnection } from './db.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 4000);
const ADMIN_PASSCODE = (process.env.ADMIN_PASSCODE || 'SAMRAJAIM2027').toUpperCase();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json());

function normalizePhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function requireAdmin(req, res, next) {
  const code = String(req.headers['x-admin-passcode'] || '').trim().toUpperCase();
  if (!code || code !== ADMIN_PASSCODE) {
    return res.status(401).json({ error: 'Unauthorized: invalid admin passcode.' });
  }
  return next();
}

async function hydrateRegistrations(rows) {
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.id);
  const placeholders = ids.map(() => '?').join(',');

  const [fighters] = await pool.query(
    `SELECT registration_id, fighter_order, fighter_name, fighter_phone, role_label
     FROM registration_fighters
     WHERE registration_id IN (${placeholders})
     ORDER BY fighter_order ASC`,
    ids
  );

  const [events] = await pool.query(
    `SELECT re.registration_id, e.id, e.title, e.subtitle, re.fee_inr AS fee
     FROM registration_events re
     JOIN events e ON e.id = re.event_id
     WHERE re.registration_id IN (${placeholders})`,
    ids
  );

  const [payments] = await pool.query(
    `SELECT registration_id, gateway, gateway_label, transaction_id, amount_inr, paid_at
     FROM payments
     WHERE registration_id IN (${placeholders})`,
    ids
  );

  return rows.map((row) => {
    const pay = payments.find((p) => p.registration_id === row.id);
    return {
      id: row.id,
      passId: row.pass_id,
      leadName: row.lead_name,
      teamName: row.team_name || '',
      college: row.college,
      department: row.department || '',
      year: row.study_year || '',
      email: row.email,
      phone: row.phone,
      totalAmount: row.total_amount_inr,
      status: row.status,
      checkedIn: Boolean(row.checked_in),
      checkedInAt: row.checked_in_at,
      createdAt: row.created_at,
      gateway: pay?.gateway || '',
      gatewayLabel: pay?.gateway_label || '',
      transactionId: pay?.transaction_id || '',
      paidAt: pay?.paid_at || row.created_at,
      fighters: fighters
        .filter((f) => f.registration_id === row.id)
        .map((f) => ({
          name: f.fighter_name,
          phone: f.fighter_phone || '',
          role: f.role_label,
        })),
      events: events
        .filter((e) => e.registration_id === row.id)
        .map((e) => ({
          id: e.id,
          title: e.title,
          subtitle: e.subtitle,
          fee: e.fee,
        })),
    };
  });
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await testDbConnection();
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Public events catalog
app.get('/api/events', async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM events WHERE is_active = TRUE ORDER BY bout_number ASC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check duplicate before payment
app.post('/api/registrations/check-duplicate', async (req, res) => {
  const { phone, email, eventIds = [] } = req.body || {};
  if (!Array.isArray(eventIds) || eventIds.length === 0) {
    return res.json({ duplicate: false });
  }

  const normPhone = normalizePhone(phone);
  const normEmail = normalizeEmail(email);
  const placeholders = eventIds.map(() => '?').join(',');

  try {
    const [rows] = await pool.query(
      `SELECT r.pass_id, re.event_id, e.title, re.phone_normalized, re.email_normalized
       FROM registration_events re
       JOIN registrations r ON r.id = re.registration_id
       JOIN events e ON e.id = re.event_id
       WHERE r.status <> 'CANCELLED'
         AND re.event_id IN (${placeholders})
         AND (re.phone_normalized = ? OR re.email_normalized = ?)`,
      [...eventIds, normPhone, normEmail]
    );

    if (rows.length > 0) {
      return res.json({
        duplicate: true,
        passId: rows[0].pass_id,
        overlappingEvents: rows.map((r) => ({ id: r.event_id, title: r.title })),
      });
    }
    return res.json({ duplicate: false });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Create registration + fighters + events + payment in one transaction
app.post('/api/registrations', async (req, res) => {
  const payload = req.body || {};
  const {
    passId,
    leadName,
    teamName,
    college,
    department,
    year,
    email,
    phone,
    events = [],
    fighters = [],
    totalAmount,
    gateway,
    gatewayLabel,
    transactionId,
    utrNumber,
  } = payload;

  if (!passId || !leadName || !college || !email || !phone || events.length === 0) {
    return res.status(400).json({ error: 'Missing required registration fields.' });
  }

  const normPhone = normalizePhone(phone);
  const normEmail = normalizeEmail(email);
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [regResult] = await conn.query(
      `INSERT INTO registrations
        (pass_id, lead_name, team_name, college, department, study_year, email, email_normalized, phone, phone_normalized, total_amount_inr, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PAID')`,
      [
        passId,
        leadName.trim(),
        teamName?.trim() || null,
        college.trim(),
        department?.trim() || null,
        year || null,
        email.trim(),
        normEmail,
        phone.trim(),
        normPhone,
        Number(totalAmount || 0),
      ]
    );

    const registrationId = regResult.insertId;

    for (let i = 0; i < fighters.length; i += 1) {
      const f = fighters[i];
      if (!f?.name?.trim()) continue;
      const fPhoneNorm = f.phone ? normalizePhone(f.phone) : null;
      await conn.query(
        `INSERT INTO registration_fighters
          (registration_id, fighter_order, fighter_name, fighter_phone, fighter_phone_normalized, role_label)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          registrationId,
          i + 1,
          f.name.trim(),
          f.phone?.trim() || null,
          fPhoneNorm || null,
          f.role || `Fighter ${i + 1}`,
        ]
      );
    }

    for (const ev of events) {
      await conn.query(
        `INSERT INTO registration_events
          (registration_id, event_id, phone_normalized, email_normalized, fee_inr)
         VALUES (?, ?, ?, ?, ?)`,
        [registrationId, ev.id, normPhone, normEmail, Number(ev.fee || 0)]
      );
    }

    await conn.query(
      `INSERT INTO payments
        (registration_id, gateway, gateway_label, transaction_id, utr_number, amount_inr, payment_status)
       VALUES (?, ?, ?, ?, ?, ?, 'SUCCESS')`,
      [
        registrationId,
        gateway || 'razorpay',
        gatewayLabel || gateway || 'Razorpay',
        transactionId,
        utrNumber || null,
        Number(totalAmount || 0),
      ]
    );

    await conn.commit();
    return res.status(201).json({ ok: true, id: registrationId, passId });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        error: 'Duplicate registration: this mobile number or email is already registered for one of the selected bouts.',
      });
    }
    return res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// Find pass by registered mobile number (lead or fighter)
app.get('/api/passes/by-phone/:phone', async (req, res) => {
  const norm = normalizePhone(req.params.phone);
  if (norm.length < 6) {
    return res.json([]);
  }
  try {
    const [rows] = await pool.query(
      `SELECT DISTINCT r.*
       FROM registrations r
       LEFT JOIN registration_fighters rf ON rf.registration_id = r.id
       WHERE r.status <> 'CANCELLED'
         AND (r.phone_normalized = ? OR rf.fighter_phone_normalized = ?)
       ORDER BY r.created_at DESC`,
      [norm, norm]
    );
    const hydrated = await hydrateRegistrations(rows);
    return res.json(hydrated);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin: list all registrations
app.get('/api/admin/registrations', requireAdmin, async (_req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM registrations ORDER BY created_at DESC'
    );
    const hydrated = await hydrateRegistrations(rows);
    res.json(hydrated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: toggle check-in
app.patch('/api/admin/registrations/:passId/checkin', requireAdmin, async (req, res) => {
  const { passId } = req.params;
  try {
    await pool.query(
      `UPDATE registrations
       SET checked_in = NOT checked_in,
           checked_in_at = CASE WHEN checked_in = 0 THEN NOW() ELSE NULL END
       WHERE pass_id = ?`,
      [passId]
    );
    const [rows] = await pool.query('SELECT * FROM registrations WHERE pass_id = ?', [passId]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Pass not found.' });
    }
    const hydrated = await hydrateRegistrations(rows);
    return res.json(hydrated[0]);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// Admin: delete registration
app.delete('/api/admin/registrations/:passId', requireAdmin, async (req, res) => {
  const { passId } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM registrations WHERE pass_id = ?', [passId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Pass not found.' });
    }
    return res.json({ ok: true, passId });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`SamrajAim 2k27 API server listening on http://localhost:${PORT}`);
});
