/**
 * Who a payment says it came from, the memo's `sourcePk`, and the check that proves a
 * sender named by address. Bits 254–255 name the form: 00 anonymous, 01 a pseudonym
 * of 1–24 ASCII letters or digits, 1s an address whose viewing key's sign is `s` and
 * whose y rides in the memo's blinding. Anything not canonical reads as anonymous.
 */
export { deriveSenderAddressBlinding, senderAddressClaim } from './address-claim';
export type { SenderAuth } from './address-claim';
export {
    claimedViewingKey,
    decodeSenderClaim,
    encodeSenderAddress,
    encodeSenderPseudonym,
    isValidSenderPseudonym,
    SENDER_PSEUDONYM_MAX,
} from './claim';
export type { SenderClaim } from './claim';
export type { PaymentSender } from './payment-sender';
