/**
 * The public memo surface: the 180-byte wire layout and its format byte, the
 * `memo_hash` a spend's proof binds, and the payment slip a sender hands a
 * recipient. Sealing a note into a memo and opening one derive keys from a shared
 * secret and live in the wallet.
 */
export { ENCRYPTED_MEMO_SIZE, MEMO_FORMAT_OFFSET, MEMO_TAG_OFFSET, MEMO_TAG_SIZE } from './layout';
export { MEMO_FORMAT_HANDSHAKE, MEMO_FORMAT_TAGGED, memoFormatOf } from './format';
export type { MemoFormatByte } from './format';
export { memoHash } from './hash';
export {
    decodePaymentSlip,
    encodePaymentSlip,
    openPaymentSlip,
    PAYMENT_SLIP_SCHEME,
    QR_SINGLE_CODE_MAX_CHARS,
    sealPaymentSlip,
} from './slip';
export type { PaymentSlipFields } from './slip';
