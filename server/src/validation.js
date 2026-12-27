'use strict';

const CODE_RE = /^[A-Z0-9]{4,12}$/;

// League codes are short, upper-case letters and digits.
function normalizeCode(raw) {
  if (typeof raw !== 'string') return null;
  const code = raw.trim().toUpperCase();
  return CODE_RE.test(code) ? code : null;
}

// Trimmed, single-spaced text without control characters.
function cleanText(value, { min = 1, max = 60 } = {}) {
  if (typeof value !== 'string') return null;
  const text = value
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length < min || text.length > max) return null;
  return text;
}

function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function toInt(value, { min = 0, max = Number.MAX_SAFE_INTEGER } = {}) {
  const n = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

function byteSize(value) {
  return Buffer.byteLength(JSON.stringify(value), 'utf8');
}

function normalizeUsername(value) {
  const name = cleanText(value, { min: 2, max: 18 });
  if (!name) return null;
  if (!/^[\p{L}\p{N} ._-]+$/u.test(name)) return null;
  return name;
}

module.exports = { CODE_RE, normalizeCode, cleanText, isPlainObject, toInt, byteSize, normalizeUsername };
