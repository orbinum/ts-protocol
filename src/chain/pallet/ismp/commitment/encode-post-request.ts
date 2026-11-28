import type { PostRequest } from '../types';
import { dynBytes, encodeStruct } from './abi';

/**
 * The ABI encoding of a POST request, in the shape `ismp_queryRequests` returns;
 * `source`/`dest` pass through verbatim, already the display strings the protocol hashes.
 */
export function encodePostRequest(p: PostRequest): Uint8Array {
    return encodeStruct([
        { dynamic: true, value: dynBytes(p.source) },
        { dynamic: true, value: dynBytes(p.dest) },
        { dynamic: false, value: p.nonce },
        { dynamic: true, value: dynBytes(p.from) },
        { dynamic: true, value: dynBytes(p.to) },
        { dynamic: false, value: p.timeoutTimestamp },
        { dynamic: true, value: dynBytes(p.body) },
    ]);
}
