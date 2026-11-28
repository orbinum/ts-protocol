/**
 * The payment slip: what a private transfer's sender hands the recipient so the note
 * is rebuilt without scanning. It carries only public facts (commitment, memo, leaf
 * index), sealed toward the recipient because pairing them off-chain would leak that
 * this recipient expects this payment. Envelope `ephPk(32) ‖ nonce_suffix(8) ‖
 * ciphertext ‖ MAC(16)`, wire string `orbslip1:{base64url}:{checksum}`.
 */
export { openPaymentSlip, sealPaymentSlip } from './cipher';
export type { PaymentSlipFields } from './payment-slip-fields';
export { QR_SINGLE_CODE_MAX_CHARS } from './qr-single-code-max-chars';
export { decodePaymentSlip, encodePaymentSlip, PAYMENT_SLIP_SCHEME } from './wire';
