import { hkdf } from '@noble/hashes/hkdf.js';
import { sha256 } from '@noble/hashes/sha2.js';

const SLIP_DOMAIN = new TextEncoder().encode('orbinum-payment-slip-v1');

/** The slip's ChaCha20-Poly1305 key: HKDF-SHA256 of the ECDH secret, domain `orbinum-payment-slip-v1`. */
export function deriveSlipKey(sharedSecret: Uint8Array): Uint8Array {
    return hkdf(sha256, sharedSecret, undefined, SLIP_DOMAIN, 32);
}
