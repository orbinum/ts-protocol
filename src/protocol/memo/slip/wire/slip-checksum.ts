import { sha256 } from '@noble/hashes/sha2.js';
import { toHex } from '../../../../foundation/encoding';
import { PAYMENT_SLIP_SCHEME } from './payment-slip-scheme';

/**
 * A slip's checksum: 8 hex characters, the first 4 bytes of SHA-256 over the scheme
 * and payload. A typo and truncation guard for a string people copy around, not
 * authentication: the envelope's MAC catches tampering.
 */
export function slipChecksum(payload: string): string {
    return toHex(sha256(new TextEncoder().encode(PAYMENT_SLIP_SCHEME + payload)).slice(0, 4)).slice(
        2
    );
}
