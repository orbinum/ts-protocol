const NONCE_PREFIX = new TextEncoder().encode('SLP1');

/** A slip's 12-byte nonce: the constant `"SLP1"`, not transmitted, then the 8-byte suffix. */
export function buildSlipNonce(suffix: Uint8Array): Uint8Array {
    const nonce = new Uint8Array(12);
    nonce.set(NONCE_PREFIX, 0);
    nonce.set(suffix, 4);
    return nonce;
}
