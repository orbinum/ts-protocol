import { assertExpected, mismatch } from '../verify';
import type { ExpectedPayment } from '../verify';
import type { PaymentProofCheck } from './payment-proof-check';
import type { ProvenPayment } from './proven-payment';
import { provePayment } from './prove-payment';
import { usableAddress } from './usable-address';

/**
 * Whether `proof` is a consistent payment of exactly `expected` to `address`, offline:
 * everything but the chain. The `sender` is only what the memo says: anyone holding
 * the proof can re-encrypt it under another name, and only `verifyPaymentProof`
 * (comparing the memo with the one the chain stored) pins it. Never throws on a bad
 * proof; throws a `TypeError` on an unusable address or expectation.
 */
export function checkPaymentProof(
    proof: string,
    options: { address: string; expected: ExpectedPayment }
): PaymentProofCheck {
    assertExpected(options.expected);
    const address = usableAddress(options.address);
    let payment: ProvenPayment | null;
    try {
        payment = provePayment(proof, address);
    } catch {
        payment = null;
    }
    if (!payment) return { ok: false, reason: 'invalid-proof' };
    const wrong = mismatch(payment, options.expected);
    return wrong ? { ok: false, reason: wrong, payment } : { ok: true, payment };
}
