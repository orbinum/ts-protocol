/**
 * Verifying a payment from its slip: `readPaymentSlip`, then the expected asset and
 * exact amount, then the commitment's presence in the chain's note tree and the memo
 * the chain stored with it, asked last and only about a slip that passed the rest. Two duties stay with the caller: store
 * `commitmentHex` under a unique constraint in the write that marks the order paid,
 * and ask a node it runs or trusts.
 */
export { assertExpected, assertFinality, mismatch } from './checks';
export { isMissingCommitment, landedLeafIndex, landedMemoMatches } from './landing';
export type {
    ExpectedPayment,
    Finality,
    NoteTreeLookup,
    PaymentVerification,
    VerifiedPayment,
} from './types';
export { verifyPayment } from './verify-payment';
