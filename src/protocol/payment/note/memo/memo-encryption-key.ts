import { sha256 } from '@noble/hashes/sha2.js';

const KEY_DOMAIN = new TextEncoder().encode('orbinum-note-encryption-v1');

/**
 * A memo's ChaCha20-Poly1305 key, `SHA256(sharedSecret ‖ commitment ‖
 * "orbinum-note-encryption-v1")`: the commitment binds it to one note.
 */
export function memoEncryptionKey(sharedSecret: Uint8Array, commitment: Uint8Array): Uint8Array {
    const h = sha256.create();
    h.update(sharedSecret);
    h.update(commitment);
    h.update(KEY_DOMAIN);
    return h.digest();
}
