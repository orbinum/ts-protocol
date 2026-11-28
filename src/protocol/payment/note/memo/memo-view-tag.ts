import { sha256 } from '@noble/hashes/sha2.js';

const VIEW_TAG_DOMAIN = new TextEncoder().encode('orbinum-view-tag-v1');

/**
 * A memo's view tag, its first nonce byte: `SHA256("orbinum-view-tag-v1" ‖
 * sharedSecret)[0]`, which a scanner compares before trying to decrypt.
 */
export function memoViewTag(sharedSecret: Uint8Array): number {
    const h = sha256.create();
    h.update(VIEW_TAG_DOMAIN);
    h.update(sharedSecret);
    return h.digest()[0]!;
}
