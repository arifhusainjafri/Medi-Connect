import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

// Load local env files first (dotenv never overrides already-set process.env vars)
dotenv.config({ path: '.env.local' });
dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// JWT secret: prefer server env var, otherwise generate a cryptographically strong in-memory fallback.
const JWT_SECRET = process.env.JWT_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const JWT_TTL_SECONDS = 60 * 60 * 8; // 8 hours

const ALLOWED_SIGNUP_ROLES = ['doctor', 'specialist', 'nurse', 'hospital_admin'] as const;
const ALL_ROLES = ['doctor', 'specialist', 'nurse', 'hospital_admin', 'super_admin'] as const;
const ALLOWED_STATUSES = ['available', 'in_consultation', 'in_surgery', 'offline', 'on_call'] as const;

const SAFE_USER_COLUMNS =
  'id, email, name, role, title, department, hospital, avatar, phone, status, biometrics_enabled, mfa_enabled, created_at, updated_at';

interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

interface AuthenticatedRequest extends Request {
  auth?: JwtPayload;
}

// -----------------------------------------------------------------------------
// Supabase server client (uses service role key if provided, else publishable key)
// -----------------------------------------------------------------------------
function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();
  return { url, key };
}

function getServerSupabase(): SupabaseClient | null {
  const { url, key } = getSupabaseConfig();
  if (!url || !key || !/^https?:\/\//i.test(url)) return null;
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

// -----------------------------------------------------------------------------
// Password hashing (scrypt + random per-user salt + constant-time compare)
// -----------------------------------------------------------------------------
function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

// -----------------------------------------------------------------------------
// Minimal HS256 JWT helpers using Node built-in crypto
// -----------------------------------------------------------------------------
function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

function signJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>, ttlSeconds = JWT_TTL_SECONDS): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64UrlEncode(JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds }));
  const signingInput = `${header}.${body}`;
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(signingInput)
    .digest();
  return `${signingInput}.${base64UrlEncode(signature)}`;
}

function verifyJwt(token: string): JwtPayload | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  if (!header || !body || !sig) return null;

  try {
    const parsedHeader = JSON.parse(base64UrlDecode(header)) as { alg?: string };
    if (parsedHeader.alg !== 'HS256') return null;

    const signingInput = `${header}.${body}`;
    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', JWT_SECRET).update(signingInput).digest()
    );
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const payload = JSON.parse(base64UrlDecode(body)) as JwtPayload;
    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || !payload.email || typeof payload.exp !== 'number' || payload.exp <= now) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

function mapSafeUser(row: Record<string, unknown>) {
  return {
    id: String(row.id ?? ''),
    email: String(row.email ?? ''),
    name: String(row.name ?? ''),
    role: String(row.role ?? 'doctor'),
    title: String(row.title ?? ''),
    department: String(row.department ?? ''),
    hospital: String(row.hospital ?? 'Royal Melbourne Hospital'),
    avatar: String(row.avatar ?? ''),
    phone: String(row.phone ?? ''),
    status: String(row.status ?? 'available'),
    biometricsEnabled: Boolean(row.biometrics_enabled),
    mfaEnabled: Boolean(row.mfa_enabled),
  };
}

function formatDbError(err: unknown): { status: number; message: string } {
  const raw =
    typeof err === 'object' && err !== null && 'message' in err
      ? String((err as { message: unknown }).message)
      : 'Database error';
  if (/relation .*users.* does not exist/i.test(raw) || /could not find the table.*users/i.test(raw)) {
    return {
      status: 503,
      message: 'The users table is not set up yet. Run supabase/schema.sql in your Supabase SQL Editor.',
    };
  }
  if (/duplicate key/i.test(raw)) {
    return { status: 409, message: 'An account with that email already exists.' };
  }
  if (/permission denied|row-level security/i.test(raw)) {
    return {
      status: 403,
      message: 'Database access denied on the users table. Verify RLS policies or set SUPABASE_SERVICE_ROLE_KEY.',
    };
  }
  return { status: 500, message: 'Unable to complete the request. Please try again.' };
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyJwt(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }
  req.auth = payload;
  next();
}

// -----------------------------------------------------------------------------
// Express Application
// -----------------------------------------------------------------------------
const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Basic health & setup status endpoint (no secrets exposed)
app.get('/api/auth/status', async (_req: Request, res: Response) => {
  const supabase = getServerSupabase();
  if (!supabase) {
    res.json({ configured: false, usersTableReady: false, userCount: 0 });
    return;
  }

  const { count, error } = await supabase
    .from('users')
    .select('id', { count: 'exact' })
    .limit(1);

  if (error) {
    res.json({
      configured: true,
      usersTableReady: false,
      userCount: 0,
      message: formatDbError(error).message,
    });
    return;
  }

  res.json({
    configured: true,
    usersTableReady: true,
    userCount: count ?? 0,
  });
});

// Register a new user in public.users and issue a JWT
app.post('/api/auth/register', async (req: Request, res: Response) => {
  const supabase = getServerSupabase();
  if (!supabase) {
    res.status(503).json({ error: 'Supabase is not configured on the server.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const name = String(body.name || '').trim();
  const requestedRole = String(body.role || 'doctor').trim();
  const title = String(body.title || '').trim().slice(0, 120);
  const department = String(body.department || 'Internal Medicine').trim().slice(0, 120);
  const hospital = String(body.hospital || 'Royal Melbourne Hospital').trim().slice(0, 160);
  const phone = String(body.phone || '').trim().slice(0, 40);

  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (password.length < 8 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    return;
  }
  if (name.length < 2 || name.length > 120) {
    res.status(400).json({ error: 'Please provide your full name (2–120 characters).' });
    return;
  }

  // Prevent privilege escalation on public signup except when bootstrapping the very first user
  const { count, error: countError } = await supabase
    .from('users')
    .select('id', { count: 'exact' })
    .limit(1);
  if (countError) {
    console.error('[Auth:register:count]', countError);
    const formatted = formatDbError(countError);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }
  const isFirstUser = (count ?? 0) === 0;
  const role = isFirstUser && ALL_ROLES.includes(requestedRole as (typeof ALL_ROLES)[number])
    ? requestedRole
    : ALLOWED_SIGNUP_ROLES.includes(requestedRole as (typeof ALLOWED_SIGNUP_ROLES)[number])
    ? requestedRole
    : 'doctor';

  const defaultTitles: Record<string, string> = {
    doctor: 'Attending Physician',
    specialist: 'Medical Specialist',
    nurse: 'Registered Nurse',
    hospital_admin: 'Hospital Administrator',
    super_admin: 'System Administrator',
  };

  const passwordHash = hashPassword(password);

  const { data, error } = await supabase
    .from('users')
    .insert({
      email,
      password_hash: passwordHash,
      name,
      role,
      title: title || defaultTitles[role] || 'Clinician',
      department,
      hospital,
      phone,
      status: 'available',
    })
    .select(SAFE_USER_COLUMNS)
    .single();

  if (error || !data) {
    console.error('[Auth:register]', error);
    const formatted = formatDbError(error);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }

  const user = mapSafeUser(data as unknown as Record<string, unknown>);
  const token = signJwt({ sub: user.id, email: user.email, role: user.role });

  res.status(201).json({
    token,
    expiresIn: JWT_TTL_SECONDS,
    user,
  });
});

// Authenticate user against public.users and issue a JWT
app.post('/api/auth/login', async (req: Request, res: Response) => {
  const supabase = getServerSupabase();
  if (!supabase) {
    res.status(503).json({ error: 'Supabase is not configured on the server.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');

  if (!isValidEmail(email) || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const { data, error } = await supabase
    .from('users')
    .select(`${SAFE_USER_COLUMNS}, password_hash`)
    .eq('email', email)
    .maybeSingle();

  if (error) {
    console.error('[Auth:login]', error);
    const formatted = formatDbError(error);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }

  const row = data as unknown as Record<string, unknown> | null;
  if (!row || typeof row.password_hash !== 'string' || !verifyPassword(password, row.password_hash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const user = mapSafeUser(row);
  const token = signJwt({ sub: user.id, email: user.email, role: user.role });

  res.json({
    token,
    expiresIn: JWT_TTL_SECONDS,
    user,
  });
});

// Verify current JWT and return fresh user profile from public.users
app.get('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const supabase = getServerSupabase();
  if (!supabase) {
    res.status(503).json({ error: 'Supabase is not configured on the server.' });
    return;
  }

  const { data, error } = await supabase
    .from('users')
    .select(SAFE_USER_COLUMNS)
    .eq('id', req.auth!.sub)
    .maybeSingle();

  if (error) {
    console.error('[Auth:me]', error);
    const formatted = formatDbError(error);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }

  if (!data) {
    res.status(401).json({ error: 'User account no longer exists.' });
    return;
  }

  res.json({ user: mapSafeUser(data as unknown as Record<string, unknown>) });
});

// Re-issue a fresh JWT while the current token is valid
app.post('/api/auth/refresh', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const token = signJwt({
    sub: req.auth!.sub,
    email: req.auth!.email,
    role: req.auth!.role,
  });
  res.json({ token, expiresIn: JWT_TTL_SECONDS });
});

app.post('/api/auth/logout', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// List clinician directory (JWT-protected, never exposes password_hash)
app.get('/api/users', requireAuth, async (_req: AuthenticatedRequest, res: Response) => {
  const supabase = getServerSupabase();
  if (!supabase) {
    res.status(503).json({ error: 'Supabase is not configured on the server.' });
    return;
  }

  const { data, error } = await supabase
    .from('users')
    .select(SAFE_USER_COLUMNS)
    .order('name', { ascending: true });

  if (error) {
    console.error('[Users:list]', error);
    const formatted = formatDbError(error);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }

  const users = (data || []).map((row) => mapSafeUser(row as unknown as Record<string, unknown>));
  res.json({ users });
});

// Update current user's profile fields (JWT-protected)
app.patch('/api/users/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const supabase = getServerSupabase();
  if (!supabase) {
    res.status(503).json({ error: 'Supabase is not configured on the server.' });
    return;
  }

  const body = (req.body || {}) as Record<string, unknown>;
  const updates: Record<string, unknown> = {};
  if (typeof body.name === 'string' && body.name.trim().length >= 2) {
    updates.name = body.name.trim().slice(0, 120);
  }
  if (typeof body.title === 'string') {
    updates.title = body.title.trim().slice(0, 120);
  }
  if (typeof body.department === 'string') {
    updates.department = body.department.trim().slice(0, 120);
  }
  if (typeof body.phone === 'string') {
    updates.phone = body.phone.trim().slice(0, 40);
  }
  if (
    typeof body.status === 'string' &&
    ALLOWED_STATUSES.includes(body.status as (typeof ALLOWED_STATUSES)[number])
  ) {
    updates.status = body.status;
  }

  if (Object.keys(updates).length === 0) {
    res.status(400).json({ error: 'No valid profile fields provided.' });
    return;
  }

  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', req.auth!.sub)
    .select(SAFE_USER_COLUMNS)
    .single();

  if (error || !data) {
    console.error('[Users:updateMe]', error);
    const formatted = formatDbError(error);
    res.status(formatted.status).json({ error: formatted.message });
    return;
  }

  res.json({ user: mapSafeUser(data as unknown as Record<string, unknown>) });
});

// Unknown API route handler
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'API route not found.' });
});

// -----------------------------------------------------------------------------
// Vite dev middleware or static dist serving
// -----------------------------------------------------------------------------
async function start() {
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const disableClientWsPlugin = {
      name: 'mediconnect-disable-hmr-client-ws',
      enforce: 'post' as const,
      transform(code: string, id: string) {
        const cleanId = id.split('?')[0].replace(/\\/g, '/');
        if (!cleanId.endsWith('/vite/dist/client/client.mjs')) return null;

        const startMarker = 'const transport = normalizeModuleRunnerTransport(';
        const endMarker = 'let willUnload = false;';
        const startIdx = code.indexOf(startMarker);
        const endIdx = code.indexOf(endMarker);
        if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return null;

        const noopTransport =
          'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });\n';
        return {
          code: code.slice(0, startIdx) + noopTransport + code.slice(endIdx),
          map: null,
        };
      },
    };

    const vite = await createViteServer({
      plugins: [disableClientWsPlugin],
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('/{*splat}', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediConnect Pro server listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
