import type { VerifiedPayment } from './verified-payment';

/**
 * The outcome of `verifyPayment`: the payment and its leaf index, or why not:
 * `not-for-you` (not sealed to this key, not this owner's note, or inconsistent),
 * `wrong-asset` / `wrong-amount` (a real slip for another payment), `not-on-chain`
 * (never paid or not landed yet) or `not-final` (in a block, not finalized yet). A
 * refusal carries no payment, so it never decrypts a slip for whoever sent it.
 */
export type PaymentVerification =
    | { ok: true; payment: VerifiedPayment & { leafIndex: number } }
    | {
          ok: false;
          reason: 'not-for-you' | 'wrong-asset' | 'wrong-amount' | 'not-on-chain' | 'not-final';
      };
