import { blake2b } from '@noble/hashes/blake2.js';
import { keccak_256 } from '@noble/hashes/sha3.js';
import { fromHex } from '../../../../foundation/encoding';
import { assertPrivateCallRequest } from '../check';
import { privateCallRequestCodec, privateCallRequestFields } from '../codec';
import type { PrivateCallRequest } from '../types';
import { PRIVATE_CALL_AUTH_VALIDATOR } from './private-call-auth-validator';

/**
 * What the call account's key signs to run `request` with the spend of `nullifier`
 * (its 32 bytes as the spend submits them), as the runtime recomputes it:
 * `keccak256(0x19 ‖ 0x00 ‖ PRIVATE_CALL_AUTH_VALIDATOR ‖ genesis_hash ‖ nullifier ‖
 * blake2_256(SCALE(request)))`. The nullifier is spent once, so the signature runs the
 * request once, from that spend only, on that chain only.
 */
export function privateCallAuthDigest(
    genesisHash: string | Uint8Array,
    nullifier: string | Uint8Array,
    request: PrivateCallRequest
): Uint8Array {
    assertPrivateCallRequest(request, 'privateCallAuthDigest');
    const genesis = typeof genesisHash === 'string' ? fromHex(genesisHash) : genesisHash;
    const spent = typeof nullifier === 'string' ? fromHex(nullifier) : nullifier;
    if (genesis.length !== 32)
        throw new Error('privateCallAuthDigest: genesis hash must be 32 bytes');
    if (spent.length !== 32) throw new Error('privateCallAuthDigest: nullifier must be 32 bytes');
    const encoded = privateCallRequestCodec.enc(
        privateCallRequestFields(request, (b) => b, fromHex) as never
    );
    const message = new Uint8Array(2 + 20 + 96);
    message.set([0x19, 0x00], 0);
    message.set(fromHex(PRIVATE_CALL_AUTH_VALIDATOR), 2);
    message.set(genesis, 22);
    message.set(spent, 54);
    message.set(blake2b(encoded, { dkLen: 32 }), 86);
    return keccak_256(message);
}
