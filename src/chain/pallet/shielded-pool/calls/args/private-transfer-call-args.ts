import type { PrivateTransferParams } from '../../types';
import { assertPrivateTransferParams } from '../validation';

/** `ShieldedPool.private_transfer`'s arguments, by name. */
export function privateTransferCallArgs(params: PrivateTransferParams) {
    assertPrivateTransferParams(params, 'privateTransfer');
    return {
        proof: params.proof,
        merkle_roots: params.merkleRoots,
        nullifiers: params.inputs.map((input) => input.nullifier),
        commitments: params.outputs.map((output) => output.commitment),
        encrypted_memos: params.outputs.map((output) => output.encryptedMemo),
        asset_id: params.assetId,
        fee: params.fee ?? 0n,
        circuit_version: params.circuitVersion,
    };
}
