import { unpackSubgroupViewingKey } from '../../../../foundation/crypto';
import { bytesToBigintLE, fromHex, isHexOfLength } from '../../../../foundation/encoding';
import { textChecksum } from '../checksum';
import { ownerPkPoint } from '../owner';
import type { PaymentAddress } from './payment-address';
import { PRIVACY_ADDRESS_SCHEME } from './privacy-address-scheme';

const MAX_ADDRESS_CHARS = 200;

/**
 * The address in an `orbpriv3:` string, or null when it is oversized, malformed,
 * mistyped, or names keys no wallet could hold: an owner key off the curve, or a
 * viewing key outside the prime subgroup, against which every ECDH would take at most
 * 8 values. The checksum covers the text as written; the fields are read in lower
 * case, so one address has one decoding.
 */
export function decodePaymentAddress(text: string): PaymentAddress | null {
    if (typeof text !== 'string' || text.length > MAX_ADDRESS_CHARS) return null;
    const trimmed = text.trim();
    if (!trimmed.startsWith(PRIVACY_ADDRESS_SCHEME)) return null;
    const parts = trimmed.slice(PRIVACY_ADDRESS_SCHEME.length).split(':');
    if (parts.length !== 3) return null;
    const [rawOwnerPk, rawViewingKey, checksum] = parts as [string, string, string];
    if (textChecksum(`${PRIVACY_ADDRESS_SCHEME}${rawOwnerPk}:${rawViewingKey}`) !== checksum) {
        return null;
    }
    const ownerPkHex = rawOwnerPk.toLowerCase();
    const viewingKeyHex = rawViewingKey.toLowerCase();
    if (!isHexOfLength(ownerPkHex, 32) || !isHexOfLength(viewingKeyHex, 32)) return null;
    const ownerPk = BigInt(ownerPkHex);
    const ownerPoint = ownerPkPoint(ownerPk);
    const viewingPublicKey = fromHex(viewingKeyHex);
    const viewingKey = unpackSubgroupViewingKey(bytesToBigintLE(viewingPublicKey));
    if (!ownerPoint || !viewingKey) return null;
    return { ownerPk, ownerPoint, viewingKey, viewingPublicKey };
}
