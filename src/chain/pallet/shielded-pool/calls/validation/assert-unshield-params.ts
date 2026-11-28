import type { UnshieldParams } from '../../types';
import {
    assertHash,
    assertPositiveU128,
    assertProof,
    assertRoot,
    assertU128,
    assertU32,
} from './primitives';

/**
 * `unshield(proof, merkle_root, nullifier, asset_id: u32, amount: u128, recipient,
 * fee: u128, change_commitment, change_encrypted_memo, circuit_version: u32)`, with a
 * positive amount. The recipient and the change memo are checked where they are encoded.
 */
export function assertUnshieldParams(params: UnshieldParams, where: string): void {
    assertProof(params.proof, `${where}.proof`);
    assertRoot(params.merkleRoot, `${where}.merkleRoot`);
    assertHash(params.nullifier, `${where}.nullifier`);
    assertU32(params.assetId, `${where}.assetId`);
    assertPositiveU128(params.amount, `${where}.amount`);
    assertU128(params.fee ?? 0n, `${where}.fee`);
    if (params.changeCommitment !== undefined) {
        assertHash(params.changeCommitment, `${where}.changeCommitment`);
    }
    assertU32(params.circuitVersion, `${where}.circuitVersion`);
}
