import { secp256k1 } from '@noble/curves/secp256k1.js';
import type { PrivateCallAuthorized, PrivateCallRequest } from '../types';
import { callAccountAddress } from './call-account-address';
import { privateCallAuthDigest } from './private-call-auth-digest';

/**
 * `request` signed by its call account's `secretKey` for the spend of `nullifier`:
 * the signature of `privateCallAuthDigest` as the runtime takes it, `r ‖ s ‖ v` with
 * a low `s` and `v` the raw recovery id (RFC 6979, so the same inputs sign the same);
 * noble's recovered format puts the recovery id first, so it is moved to the end.
 * Throws when `secretKey` is not `request.account`'s.
 */
export function signPrivateCall(
    secretKey: Uint8Array,
    genesisHash: string | Uint8Array,
    nullifier: string | Uint8Array,
    request: PrivateCallRequest
): PrivateCallAuthorized {
    if (callAccountAddress(secretKey) !== request.account.toLowerCase()) {
        throw new Error('signPrivateCall: the key is not the call account');
    }
    const digest = privateCallAuthDigest(genesisHash, nullifier, request);
    const recovered = secp256k1.sign(digest, secretKey, { prehash: false, format: 'recovered' });
    const signature = new Uint8Array(65);
    signature.set(recovered.subarray(1), 0);
    signature[64] = recovered[0]!;
    return { request, signature };
}
