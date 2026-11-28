import type { PaymentViewingKey } from '../../keys';
import { openSlipPayment } from './open-slip-payment';
import type { ReceivedPayment } from './received-payment';

/**
 * The payment in `slip` when it is sealed to `key`, its note is the key owner's and
 * its commitment recomputes from the memo; else null. Consistent, not paid: anyone
 * with the address can seal one around a note never submitted, and its `sender` is
 * only what the slip says until `verifyPayment` checks it against the memo the chain
 * stored. Never throws on a bad slip; throws a `TypeError` on an unusable key.
 */
export function readPaymentSlip(slip: string, key: PaymentViewingKey): ReceivedPayment | null {
    return openSlipPayment(slip, key)?.payment ?? null;
}
