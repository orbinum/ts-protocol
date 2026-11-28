/**
 * The payer's `orbproof1:{commitment}:{memo}:{ephemeralSecretKey}:{checksum}` proof: with
 * it and the recipient's public address a server reaches the memo's shared secret and
 * checks the note. It reveals this one note's amount, asset and declared sender, and
 * nothing that spends. Not sealed: it is meant for a server with no secret; send it
 * over TLS. A payment is its `commitmentHex`.
 */
export { decodePaymentProof } from './decode-payment-proof';
export { encodePaymentProof } from './encode-payment-proof';
export { isWellFormedPaymentProof } from './is-well-formed-payment-proof';
export type { PaymentProof } from './payment-proof';
export { PAYMENT_PROOF_SCHEME } from './payment-proof-scheme';
