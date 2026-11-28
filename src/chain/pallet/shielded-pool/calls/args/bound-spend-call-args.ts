import { boundActionArg } from '../../../../../protocol';
import { MemoFormat } from '../../../../../protocol/memo/envelope';
import type { BoundSpendParams } from '../../types';
import { assertBoundSpendParams } from '../validation';

/**
 * `ShieldedPool.bound_spend`'s arguments, by name. No recipient: the runtime pays the
 * action's executor, which the proof must name.
 */
export function boundSpendCallArgs(params: BoundSpendParams) {
    assertBoundSpendParams(params, 'boundSpend');
    const changeMemo = params.changeEncryptedMemo;
    if (changeMemo && changeMemo.length > 0) MemoFormat.validate(changeMemo, 'changeEncryptedMemo');
    return {
        proof: params.proof,
        merkle_root: params.merkleRoot,
        nullifier: params.nullifier,
        asset_id: params.assetId,
        amount: params.amount,
        fee: params.fee ?? 0n,
        change_commitment: params.changeCommitment ?? '0x' + '00'.repeat(32),
        change_encrypted_memo: changeMemo && changeMemo.length > 0 ? changeMemo : new Uint8Array(0),
        circuit_version: params.circuitVersion,
        action: boundActionArg(params.action),
    };
}
