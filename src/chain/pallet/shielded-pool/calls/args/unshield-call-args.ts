import { accountIdHexToSs58 } from '../../../../../foundation';
import { MemoFormat } from '../../../../../protocol/memo/envelope';
import type { UnshieldParams } from '../../types';
import { assertUnshieldParams } from '../validation';

/**
 * `ShieldedPool.unshield`'s arguments, by name; the recipient as SS58, which PAPI's
 * AccountId32 codec takes. A total unshield carries no change.
 */
export function unshieldCallArgs(params: UnshieldParams) {
    assertUnshieldParams(params, 'unshield');
    const recipient = accountIdHexToSs58(params.recipientAddress);
    if (!recipient) throw new Error(`Invalid recipientAddress: ${params.recipientAddress}`);
    const changeMemo = params.changeEncryptedMemo;
    if (changeMemo && changeMemo.length > 0) MemoFormat.validate(changeMemo, 'changeEncryptedMemo');
    return {
        proof: params.proof,
        merkle_root: params.merkleRoot,
        nullifier: params.nullifier,
        asset_id: params.assetId,
        amount: params.amount,
        recipient,
        fee: params.fee ?? 0n,
        change_commitment: params.changeCommitment ?? '0x' + '00'.repeat(32),
        change_encrypted_memo: changeMemo && changeMemo.length > 0 ? changeMemo : new Uint8Array(0),
        circuit_version: params.circuitVersion,
    };
}
