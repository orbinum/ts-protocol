import type { PaymentProofCheck } from './payment-proof-check';
import type { ProvenPayment } from './proven-payment';

/**
 * The outcome of `verifyPaymentProof`: the payment and its leaf index; a refusal of
 * `checkPaymentProof`, or `invalid-proof` for a memo other than the one the chain
 * stored; or `not-on-chain` (never paid or not landed yet) or `not-final` (in a block,
 * not finalized yet).
 */
export type PaymentProofVerification =
    | { ok: true; payment: ProvenPayment & { leafIndex: number } }
    | Extract<PaymentProofCheck, { ok: false }>
    | { ok: false; reason: 'not-on-chain' | 'not-final'; payment: ProvenPayment };
