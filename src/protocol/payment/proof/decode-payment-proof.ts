import { fromHex, toHex } from '../../../foundation/encoding';
import { textChecksum } from '../keys';
import { isWellFormedPaymentProof } from './is-well-formed-payment-proof';
import type { PaymentProof } from './payment-proof';
import { PAYMENT_PROOF_SCHEME } from './payment-proof-scheme';

const MAX_PROOF_CHARS = 1024;

/**
 * The fields of an `orbproof1:` string, lowercased so one payment has one
 * `commitmentHex` to deduplicate orders by; null when it is oversized, malformed or
 * mistyped.
 */
export function decodePaymentProof(text: string): PaymentProof | null {
    if (typeof text !== 'string' || text.length > MAX_PROOF_CHARS) return null;
    const trimmed = text.trim();
    if (!trimmed.startsWith(PAYMENT_PROOF_SCHEME)) return null;
    const parts = trimmed.slice(PAYMENT_PROOF_SCHEME.length).split(':');
    if (parts.length !== 4) return null;
    const [commitmentHex, encryptedMemo, ephemeralSecretKey, checksum] = parts as [
        string,
        string,
        string,
        string,
    ];
    const proof = { commitmentHex, encryptedMemo, ephemeralSecretKey };
    if (!isWellFormedPaymentProof(proof)) return null;
    if (textChecksum(trimmed.slice(0, trimmed.lastIndexOf(':'))) !== checksum) return null;
    const canonical = (hex: string) => toHex(fromHex(hex));
    return {
        commitmentHex: canonical(commitmentHex),
        encryptedMemo: canonical(encryptedMemo),
        ephemeralSecretKey: canonical(ephemeralSecretKey),
    };
}
