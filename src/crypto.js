import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';

const enc = new TextEncoder();
const dec = new TextDecoder();
export const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
export const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
export async function fingerprint(bytes) {
  return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)));
}
export function pixelPattern(digest) {
  if (!/^[a-f0-9]{64}$/.test(digest)) throw new Error('Expected SHA-256 hex');
  return Array.from({length: 64}, (_, i) => parseInt(digest[i], 16) % 4);
}
async function derive(secret, salt) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveKey']);
  return crypto.subtle.deriveKey({name:'HKDF', hash:'SHA-256', salt, info:enc.encode('QCAT educational envelope v1')}, key, {name:'AES-GCM',length:256}, false, ['encrypt','decrypt']);
}
export async function encryptDemo(message) {
  const keys = ml_kem768.keygen();
  const sender = ml_kem768.encapsulate(keys.publicKey);
  const recipient = ml_kem768.decapsulate(sender.cipherText, keys.secretKey);
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  if (!equal(sender.sharedSecret, recipient)) throw new Error('Shared secrets differ');
  const senderKey = await derive(sender.sharedSecret, salt);
  const recipientKey = await derive(recipient, salt);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv}, senderKey, enc.encode(message)));
  const recovered = dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv}, recipientKey, sealed));
  const modified = sealed.slice(); modified[0] ^= 1;
  let tamperRejected = false;
  try { await crypto.subtle.decrypt({name:'AES-GCM',iv}, recipientKey, modified); }
  catch (err) { if (err.name !== 'OperationError') throw err; tamperRejected = true; }
  const result = {matched:equal(sender.sharedSecret, recipient), recovered, tamperRejected, publicKeyBytes:keys.publicKey.length, encapsulationBytes:sender.cipherText.length, ciphertextBytes:sealed.length, publicKeyFingerprint:await fingerprint(keys.publicKey), ciphertext:hex(sealed)};
  keys.secretKey.fill(0); sender.sharedSecret.fill(0); recipient.fill(0);
  return result;
}
export function signatureDemo(message) {
  const keys = ml_dsa65.keygen();
  const msg = enc.encode(message);
  const signature = ml_dsa65.sign(msg, keys.secretKey);
  const valid = ml_dsa65.verify(signature, msg, keys.publicKey);
  const tamperedValid = ml_dsa65.verify(signature, enc.encode(message+'!'), keys.publicKey);
  keys.secretKey.fill(0);
  return {valid, tamperedValid, publicKeyBytes:keys.publicKey.length, signatureBytes:signature.length, signature:hex(signature), publicKey:hex(keys.publicKey)};
}
