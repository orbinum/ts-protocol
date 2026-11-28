import { scalarToHex, toHex } from '../../../../foundation/encoding';
import { decodePaymentAddress } from './decode-payment-address';

/** An `orbpriv3:` address as its two lowercase hex fields, or null under `decodePaymentAddress`'s rules. */
export function decodePrivacyAddress(
    text: string
): { ownerPkHex: string; viewingPublicKeyHex: string } | null {
    const address = decodePaymentAddress(text);
    return address
        ? {
              ownerPkHex: scalarToHex(address.ownerPk),
              viewingPublicKeyHex: toHex(address.viewingPublicKey),
          }
        : null;
}
