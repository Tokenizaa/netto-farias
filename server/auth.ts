import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { loadStore, saveStore } from './store.ts';

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
}

export function isEnvAdminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD?.trim());
}

export function isClaimedAdminConfigured(): boolean {
  const store = loadStore();
  return Boolean(store.adminAuth?.passwordHash && store.adminAuth?.salt);
}

export function needsFirstRunSetup(): boolean {
  return !isEnvAdminConfigured() && !isClaimedAdminConfigured();
}

function hashPasswordScrypt(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

export function claimInitialAdminPassword(password: string): {
  ok: boolean;
  error?: string;
} {
  if (isEnvAdminConfigured()) {
    return {
      ok: false,
      error: 'A senha de administração já está configurada por variável de ambiente.',
    };
  }
  if (isClaimedAdminConfigured()) {
    return {
      ok: false,
      error: 'O acesso administrativo inicial já foi configurado.',
    };
  }
  if (!password || password.length < 8) {
    return {
      ok: false,
      error: 'A senha inicial deve ter pelo menos 8 caracteres.',
    };
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPasswordScrypt(password, salt).toString('hex');

  const store = loadStore();
  store.adminAuth = {
    passwordHash,
    salt,
    claimedAt: new Date().toISOString(),
  };
  saveStore(store);

  return { ok: true };
}

export function verifyAdminPassword(candidate: string): boolean {
  if (!candidate) return false;

  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (envPassword) {
    const a = Buffer.from(candidate, 'utf8');
    const b = Buffer.from(envPassword, 'utf8');
    if (a.length !== b.length) {
      // Constant-time compare against dummy buffer to avoid length leak
      crypto.timingSafeEqual(a, Buffer.alloc(a.length));
      return false;
    }
    return crypto.timingSafeEqual(a, b);
  }

  const store = loadStore();
  const { passwordHash, salt } = store.adminAuth || {};
  if (!passwordHash || !salt) {
    return false;
  }

  const derived = hashPasswordScrypt(candidate, salt);
  const storedBuf = Buffer.from(passwordHash, 'hex');
  if (derived.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, storedBuf);
}

interface SessionPayload {
  role: 'admin';
  iat: number;
  exp: number;
}

export function createSessionToken(): string {
  const payload: SessionPayload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [encoded, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as SessionPayload;
    if (payload.role !== 'admin') return false;
    if (typeof payload.exp !== 'number' || Date.now() > payload.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({
      error: 'Não autorizado. Faça login na curadoria administrativa.',
    });
    return;
  }
  next();
}
