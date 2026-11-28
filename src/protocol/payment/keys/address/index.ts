/**
 * The recipient's public `orbpriv3:{ownerPk}:{packed viewing key}:{checksum}` address,
 * the one a shop prints on its checkout page so a payer's proof is checked with no
 * secret on the server.
 */
export { decodePaymentAddress } from './decode-payment-address';
export { decodePrivacyAddress } from './decode-privacy-address';
export { encodePrivacyAddress } from './encode-privacy-address';
export type { PaymentAddress } from './payment-address';
export { PRIVACY_ADDRESS_SCHEME } from './privacy-address-scheme';
