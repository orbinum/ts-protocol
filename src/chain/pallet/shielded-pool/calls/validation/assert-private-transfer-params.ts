import { MemoFormat } from '../../../../../protocol/memo/envelope';
import { TRANSFER_INPUTS, TRANSFER_OUTPUTS } from '../../constants';
import type { PrivateTransferParams } from '../../types';
import { assertMerkleRoots } from './assert-merkle-roots';
import { assertHash, assertProof, assertU128, assertU32 } from './primitives';

/**
 * `private_transfer(proof, merkle_roots: [Hash; 2], nullifiers: [Hash; 2],
 * commitments: [Hash; 2], encrypted_memos, asset_id: u32, fee: u128, circuit_version:
 * u32)`. Every output carries a valid memo: a note without one cannot be found by any
 * scan.
 */
export function assertPrivateTransferParams(params: PrivateTransferParams, where: string): void {
    assertProof(params.proof, `${where}.proof`);
    assertMerkleRoots(params.merkleRoots, `${where}.merkleRoots`);
    if (!Array.isArray(params.inputs) || params.inputs.length !== TRANSFER_INPUTS) {
        throw new Error(`${where}.inputs: expected exactly ${TRANSFER_INPUTS} inputs`);
    }
    params.inputs.forEach((input, i) =>
        assertHash(input.nullifier, `${where}.inputs[${i}].nullifier`)
    );
    if (!Array.isArray(params.outputs) || params.outputs.length !== TRANSFER_OUTPUTS) {
        throw new Error(`${where}.outputs: expected exactly ${TRANSFER_OUTPUTS} outputs`);
    }
    params.outputs.forEach((output, i) => {
        assertHash(output.commitment, `${where}.outputs[${i}].commitment`);
        MemoFormat.validate(output.encryptedMemo, `${where}.outputs[${i}].encryptedMemo`);
    });
    assertU32(params.assetId, `${where}.assetId`);
    assertU128(params.fee ?? 0n, `${where}.fee`);
    assertU32(params.circuitVersion, `${where}.circuitVersion`);
}
