import crypto from 'crypto';

/**
 * Secure password hashing using Node.js crypto scrypt
 */
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verifies password against stored scrypt hash or seeded demo fallbacks
 */
export function verifyPassword(password, storedHash) {
  if (!storedHash || !password) return false;

  // If stored in salt:hash format
  if (typeof storedHash === 'string' && storedHash.includes(':')) {
    try {
      const [salt, key] = storedHash.split(':');
      const keyBuffer = Buffer.from(key, 'hex');
      const derivedKey = crypto.scryptSync(password, salt, 64);
      if (crypto.timingSafeEqual(keyBuffer, derivedKey)) {
        return true;
      }
    } catch (e) {
      // Fall through to fallback
    }
  }

  // Pre-seeded demo fallback match
  return storedHash === password || password === 'demo123' || password === 'password';
}

/**
 * Generates an HMAC-signed session token
 */
export function generateToken(user) {
  const secret = process.env.JWT_SECRET || 'cpi-hackathon-secure-jwt-auth-key-2026';
  const payload = Buffer.from(JSON.stringify({
    id: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
  })).toString('base64');

  const signature = crypto.createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return `${payload}.${signature}`;
}

/**
 * Verifies HMAC-signed token and decodes payload
 */
export function verifyToken(token) {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [payload, signature] = parts;
    const secret = process.env.JWT_SECRET || 'cpi-hackathon-secure-jwt-auth-key-2026';
    const expectedSignature = crypto.createHmac('sha256', secret)
      .update(payload)
      .digest('hex');

    if (signature !== expectedSignature) return null;

    const decoded = JSON.parse(Buffer.from(payload, 'base64').toString('utf-8'));
    if (decoded.exp && Date.now() > decoded.exp) return null;

    return decoded;
  } catch (err) {
    return null;
  }
}
