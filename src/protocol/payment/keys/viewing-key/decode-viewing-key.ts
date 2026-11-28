import { fromHex, isHexOfLength } from '../../../../foundation/encoding';
import { textChecksum } from '../checksum';
import type { PaymentViewingKey } from './payment-viewing-key';
import { usableViewingKey } from './usable-viewing-key';
import { VIEWING_KEY_SCHEME } from './viewing-key-scheme';

const MAX_VIEWING_KEY_CHARS = 200;

/** The key in an `orbview1:` string, or null when it is oversized, malformed, mistyped or unusable. */
export function decodeViewingKey(text: string): PaymentViewingKey | null {
    if (typeof text !== 'string' || text.length > MAX_VIEWING_KEY_CHARS) return null;
    const trimmed = text.trim();
    if (!trimmed.startsWith(VIEWING_KEY_SCHEME)) return null;
    const parts = trimmed.slice(VIEWING_KEY_SCHEME.length).split(':');
    if (parts.length !== 3) return null;
    const [ivskHex, ownerPkHex, checksum] = parts as [string, string, string];
    if (!isHexOfLength(ivskHex, 32) || !isHexOfLength(ownerPkHex, 32)) return null;
    if (textChecksum(`${VIEWING_KEY_SCHEME}${ivskHex}:${ownerPkHex}`) !== checksum) return null;
    const key = { viewingSecretKey: fromHex(ivskHex), ownerPk: BigInt(ownerPkHex) };
    try {
        usableViewingKey(key);
    } catch {
        return null;
    }
    return key;
}
