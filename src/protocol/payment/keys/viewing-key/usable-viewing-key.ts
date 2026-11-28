import { ownerPkPoint } from '../owner';
import type { PaymentViewingKey } from './payment-viewing-key';

/**
 * The key's owner point, or a thrown `TypeError`: a key that cannot be one is a wiring
 * bug (a truncated or zeroed buffer, a swapped field), and answering "not yours" to
 * every slip would hide it.
 */
export function usableViewingKey(key: PaymentViewingKey): [bigint, bigint] {
    const secret = key?.viewingSecretKey;
    if (!(secret instanceof Uint8Array) || secret.length !== 32 || secret.every((b) => b === 0)) {
        throw new TypeError('viewing key: the viewing secret key must be 32 non-zero bytes');
    }
    const point = ownerPkPoint(key.ownerPk);
    if (!point) throw new TypeError('viewing key: ownerPk is not a usable owner key');
    return point;
}
