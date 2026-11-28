/**
 * Verifying a payment from the payer's proof with the recipient's public address
 * only: the proof's ephemeral must be the memo's, the note must open, be the
 * address's and recompute to the proof's commitment, then the expected asset and
 * amount, then (in `verifyPaymentProof`) the chain. A sender named by address needs
 * the recipient's viewing key, which this path lacks, so such a note is refused.
 */
export { checkPaymentProof } from './check-payment-proof';
export type { PaymentProofCheck } from './payment-proof-check';
export type { PaymentProofVerification } from './payment-proof-verification';
export type { ProvenPayment } from './proven-payment';
export { verifyPaymentProof } from './verify-payment-proof';
