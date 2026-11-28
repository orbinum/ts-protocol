import type { GetRequest } from '../types';
import { dynBytes, dynBytesArray, encodeStruct } from './abi';

/**
 * The ABI encoding of a GET request, in `EvmHost.json`'s `struct GetRequest` order:
 * `source, dest, nonce, from, timeoutTimestamp, keys, height, context`, not the Rust
 * struct's (`timeoutTimestamp` moves up next to `from`, `context` goes last).
 */
export function encodeGetRequest(g: GetRequest): Uint8Array {
    return encodeStruct([
        { dynamic: true, value: dynBytes(g.source) },
        { dynamic: true, value: dynBytes(g.dest) },
        { dynamic: false, value: g.nonce },
        { dynamic: true, value: dynBytes(g.from) },
        { dynamic: false, value: g.timeoutTimestamp },
        { dynamic: true, value: dynBytesArray(g.keys) },
        { dynamic: false, value: g.height },
        { dynamic: true, value: dynBytes(g.context) },
    ]);
}
