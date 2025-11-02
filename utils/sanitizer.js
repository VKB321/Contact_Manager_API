// Utility to redact/mask sensitive fields before logging
const SENSITIVE_KEYS = ['password', 'cpassword', 'token', 'authorization', 'auth', 'secret', 'secret_key', 'secretKey', 'apiKey', 'apikey'];

function maskString(str) {
  if (typeof str !== 'string') return str;
  if (str.length <= 6) return '****';
  return str.slice(0, 3) + '****' + str.slice(-3);
}

function maskValue(key, value) {
  if (!value) return value;
  if (typeof value === 'string') return maskString(value);
  if (typeof value === 'object') return sanitizeObject(value);
  return value;
}

function sanitizeObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeObject);
  const out = {};
  for (const k of Object.keys(obj)) {
    const kl = k.toLowerCase();
    if (SENSITIVE_KEYS.includes(kl) || SENSITIVE_KEYS.some(s => kl.includes(s))) {
      out[k] = maskValue(k, obj[k]);
    } else if (typeof obj[k] === 'object') {
      out[k] = sanitizeObject(obj[k]);
    } else if (typeof obj[k] === 'string') {
      // mask emails partially
      if (/^[^@\s]+@[^@\s]+$/.test(obj[k])) {
        const [local, domain] = obj[k].split('@');
        out[k] = `${local.slice(0, Math.min(3, local.length))}****@${domain}`;
      } else {
        out[k] = obj[k];
      }
    } else {
      out[k] = obj[k];
    }
  }
  return out;
}

module.exports = { sanitizeObject, maskString };
