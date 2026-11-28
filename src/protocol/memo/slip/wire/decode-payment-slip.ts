import { base64UrlDecode, fromHex } from '../../../../foundation/encoding';
import { MAX_SLIP_TEXT_LENGTH } from './max-slip-text-length';
import { PAYMENT_SLIP_SCHEME } from './payment-slip-scheme';
import { slipChecksum } from './slip-checksum';

/**
 * The sealed envelope in an `orbslip1:` string, or null for a wrong scheme, an
 * oversized string (refused before it is hashed), a bad checksum or a malformed
 * payload. Hex goes through `fromHex`, whose strict rules keep near-hex from
 * decoding into other bytes.
 */
export function decodePaymentSlip(text: string): Uint8Array | null {
    if (typeof text !== 'string') return null;
    if (text.length > MAX_SLIP_TEXT_LENGTH) return null;
    if (!text.startsWith(PAYMENT_SLIP_SCHEME)) return null;
    const rest = text.slice(PAYMENT_SLIP_SCHEME.length);
    const sep = rest.lastIndexOf(':');
    if (sep < 0) return null;
    const payload = rest.slice(0, sep);
    if (slipChecksum(payload) !== rest.slice(sep + 1)) return null;
    try {
        return fromHex(base64UrlDecode(payload));
    } catch {
        return null;
    }
}
