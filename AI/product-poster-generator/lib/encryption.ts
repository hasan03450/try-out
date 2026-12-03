import { gcm } from '@noble/ciphers/aes.js';
import { randomBytes } from 'crypto';

function getKey(): Uint8Array {
  const hex = process.env.ENCRYPTION_KEY;
  if (!hex) throw new Error('ENCRYPTION_KEY environment variable is not set');
  if (hex.length !== 64) throw new Error('ENCRYPTION_KEY must be a 64-character hex string (32 bytes)');
  return Buffer.from(hex, 'hex');
}

export function encrypt(plaintext: string): string {
  const key = getKey();
  const iv = randomBytes(12);
  const cipher = gcm(key, iv);
  const ciphertext = cipher.encrypt(new TextEncoder().encode(plaintext));
  return Buffer.concat([iv, Buffer.from(ciphertext)]).toString('base64');
}

export function decrypt(payload: string): string {
  const key = getKey();
  const data = Buffer.from(payload, 'base64');
  const iv = data.subarray(0, 12);
  const ciphertext = data.subarray(12);
  const cipher = gcm(key, iv);
  const plaintext = cipher.decrypt(ciphertext);
  return new TextDecoder().decode(plaintext);
}

export function maskKey(key: string): string {
  if (key.length < 12) return '••••';
  return key.slice(0, 4) + '••••••••••••' + key.slice(-4);
}

const MASKED_PATTERN = /^.{4}••{4,}.{4}$/;

export function isMaskedKey(value: string): boolean {
  return MASKED_PATTERN.test(value);
}
