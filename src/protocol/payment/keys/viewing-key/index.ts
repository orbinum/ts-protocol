/**
 * The key a payment verifier holds, exported as
 * `orbview1:{viewingSecretKey}:{ownerPk}:{checksum}`. It reads every payment to that
 * address and cannot spend or tell a spent note from an unspent one; treat it like a
 * read-only API secret.
 */
export { decodeViewingKey } from './decode-viewing-key';
export { encodeViewingKey } from './encode-viewing-key';
export type { PaymentViewingKey } from './payment-viewing-key';
export { usableViewingKey } from './usable-viewing-key';
export { VIEWING_KEY_SCHEME } from './viewing-key-scheme';
