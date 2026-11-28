import type { ProvenPayment } from './proven-payment';

/**
 * The outcome of `checkPaymentProof`, offline: the payment, or why not:
 * `invalid-proof` (malformed, not this address's note, or inconsistent), or
 * `wrong-asset` / `wrong-amount` (a real payment, not the one expected).
 */
export type PaymentProofCheck =
    | { ok: true; payment: ProvenPayment }
    | {
          ok: false;
          reason: 'invalid-proof' | 'wrong-asset' | 'wrong-amount';
          payment?: ProvenPayment;
      };
