import bcrypt from "bcryptjs";

// JWT Secret Key (dapat diset di .env atau default fallback)
const JWT_SECRET = process.env.JWT_SECRET || "rimbi_palembang_super_secure_key_2026_mzf";
const TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 jam

/**
 * Sanitasi string ketat untuk mencegah serangan XSS dan injection
 */
export function sanitizeString(input: unknown): string {
  if (typeof input !== "string") {
    if (input === null || input === undefined) return "";
    return String(input);
  }

  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<[^>]+>/g, "") // Hapus semua tag HTML
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "") // cegah onclick, onerror, onload dsb
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "") // karakter kontrol tak terlihat
    .trim();
}

/**
 * Sanitasi rekursif untuk object request body
 */
export function sanitizeObject<T>(obj: T): T {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === "string") return sanitizeString(obj) as unknown as T;
  if (typeof obj === "number" || typeof obj === "boolean") return obj;

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item)) as unknown as T;
  }

  if (typeof obj === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[sanitizeString(key)] = sanitizeObject(value);
    }
    return result as unknown as T;
  }

  return obj;
}

/**
 * Hash password dengan bcryptjs
 */
export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, 10);
}

/**
 * Verifikasi password
 */
export async function verifyPassword(plainText: string, hash: string): Promise<boolean> {
  try {
    return await bcrypt.compare(plainText, hash);
  } catch {
    return false;
  }
}

/**
 * Helper Base64URL
 */
function base64UrlEncode(str: string): string {
  return Buffer.from(str)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function base64UrlDecode(str: string): string {
  str = str.replace(/-/g, "+").replace(/_/g, "/");
  while (str.length % 4) {
    str += "=";
  }
  return Buffer.from(str, "base64").toString("utf8");
}

/**
 * Buat JWT Signed Token sederhana dan aman (HMAC SHA-256)
 */
export async function createJwtToken(payload: { id: number; username: string; role: string; name: string }): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const encodedHeader = base64UrlEncode(JSON.stringify(header));

  const issuedAt = Date.now();
  const expiresAt = issuedAt + TOKEN_EXPIRY_MS;

  const dataPayload = {
    ...payload,
    iat: Math.floor(issuedAt / 1000),
    exp: Math.floor(expiresAt / 1000),
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(dataPayload));

  const signatureInput = `${encodedHeader}.${encodedPayload}`;
  
  // Menggunakan SubtleCrypto HMAC
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(JWT_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signatureBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(signatureInput)
  );

  const signature = Buffer.from(signatureBuffer)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Verifikasi JWT Token
 */
export async function verifyJwtToken(token: string): Promise<{
  valid: boolean;
  payload?: { id: number; username: string; role: string; name: string; exp: number };
  error?: string;
}> {
  try {
    if (!token || typeof token !== "string") {
      return { valid: false, error: "Token tidak disediakan" };
    }

    const parts = token.split(".");
    if (parts.length !== 3) {
      return { valid: false, error: "Format token tidak valid" };
    }

    const [encodedHeader, encodedPayload, signature] = parts;
    const signatureInput = `${encodedHeader}.${encodedPayload}`;

    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(JWT_SECRET),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    // Decode signature
    const sigStr = signature.replace(/-/g, "+").replace(/_/g, "/");
    let paddedSig = sigStr;
    while (paddedSig.length % 4) paddedSig += "=";
    const sigBytes = Buffer.from(paddedSig, "base64");

    const isValid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes,
      encoder.encode(signatureInput)
    );

    if (!isValid) {
      return { valid: false, error: "Tanda tangan token tidak valid (manipulasi terdeteksi)" };
    }

    const payloadJson = base64UrlDecode(encodedPayload);
    const payload = JSON.parse(payloadJson);

    // Cek kedaluwarsa
    const nowSec = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < nowSec) {
      return { valid: false, error: "Sesi telah kedaluwarsa. Silakan login kembali" };
    }

    return { valid: true, payload };
  } catch (err) {
    return { valid: false, error: "Gagal memverifikasi token keamanan" };
  }
}

/**
 * Rate limiter in-memory sederhana untuk pencegahan brute force
 */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(key: string, maxRequests: number = 20, windowMs: number = 60000): { allowed: boolean; remaining: number } {
  const now = Date.now();
  const record = rateLimitMap.get(key);

  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  record.count += 1;
  return { allowed: true, remaining: maxRequests - record.count };
}
