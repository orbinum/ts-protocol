import type { PrivateCallRequest } from './private-call-request';

/**
 * A request and its account's consent (`evm::private_call::Authorized`): the
 * secp256k1 signature `r ‖ s ‖ v` (low `s`, `v` the raw recovery id) of
 * `privateCallAuthDigest`, which ties it to one spend's nullifier.
 */
export interface PrivateCallAuthorized {
    request: PrivateCallRequest;
    signature: Uint8Array;
}
