import { decodePaymentAddress } from '../../keys';
import type { PaymentAddress } from '../../keys';

let lastAddress: { text: string; decoded: PaymentAddress } | undefined;

/**
 * The address a verifier was configured with, decoded, or a thrown `TypeError` when no
 * wallet could hold it: a misconfigured server. A verifier sends the same address on
 * every request and decoding costs two subgroup checks, so the last one is kept.
 */
export function usableAddress(address: string): PaymentAddress {
    if (lastAddress?.text === address) return lastAddress.decoded;
    const decoded = decodePaymentAddress(address);
    if (!decoded) {
        throw new TypeError('payment verification: address is not a valid orbpriv3 address');
    }
    lastAddress = { text: address, decoded };
    return decoded;
}
