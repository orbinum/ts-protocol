import { scalarToHex, toHex } from '../../../../foundation/encoding';
import { textChecksum } from '../checksum';
import type { PaymentViewingKey } from './payment-viewing-key';
import { usableViewingKey } from './usable-viewing-key';
import { VIEWING_KEY_SCHEME } from './viewing-key-scheme';

/** The key as an `orbview1:` string. Throws a `TypeError` on an unusable key. */
export function encodeViewingKey(key: PaymentViewingKey): string {
    usableViewingKey(key);
    const body = `${VIEWING_KEY_SCHEME}${toHex(key.viewingSecretKey)}:${scalarToHex(key.ownerPk)}`;
    return `${body}:${textChecksum(body)}`;
}
