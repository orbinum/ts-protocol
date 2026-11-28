import type { VerifiedPayment } from './verified-payment';

/**
 * The outcome of `verifyPayment`: the payment and its leaf index, or why not:
 * `not-accepted` (not sealed to this key, not this owner's note, inconsistent, another
 * asset or amount, or a memo other than the one the chain stored, all one answer so a
 * probing sender learns nothing), `not-on-chain` (never paid or not landed yet) or
 * `not-final` (in a block, not finalized yet). A refusal carries no payment, so it
 * never decrypts a slip for whoever sent it.
 */
export type PaymentVerification =
    | { ok: true; payment: VerifiedPayment & { leafIndex: number } }
    | { ok: false; reason: 'not-accepted' | 'not-on-chain' | 'not-final' };
