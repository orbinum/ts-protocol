import { base64UrlEncode, toHex } from '../../../../foundation/encoding';
import { PAYMENT_SLIP_SCHEME } from './payment-slip-scheme';
import { slipChecksum } from './slip-checksum';

/** A sealed slip envelope as a shareable `orbslip1:{payload}:{checksum}` string. */
export function encodePaymentSlip(envelope: Uint8Array): string {
    const payload = base64UrlEncode(toHex(envelope));
    return `${PAYMENT_SLIP_SCHEME}${payload}:${slipChecksum(payload)}`;
}
