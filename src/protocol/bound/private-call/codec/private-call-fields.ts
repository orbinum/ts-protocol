import type { PrivateCallAuthorized } from '../types';
import { privateCallRequestFields } from './private-call-request-fields';

/** `privateCallRequestFields`, and the signature rendered by `bytes`. */
export function privateCallFields<K, A>(
    call: PrivateCallAuthorized,
    bytes: (bytes: Uint8Array) => K,
    address: (hex: string) => A
) {
    return {
        request: privateCallRequestFields(call.request, bytes, address),
        signature: bytes(call.signature),
    };
}
