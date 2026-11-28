/**
 * `shieldedPool.unshield`: withdraws to a public address. `amount` is what the recipient
 * receives; `recipientAddress` the AccountId32 as `0x` 32-byte hex; `fee` (default 0n,
 * `note_value == amount + fee + changeValue` in the circuit) a ZK public input, at least
 * `MinSpendFee`, credited to the block author's validator account, which claims it with
 * `claim_fees` (a private call's gas share goes to the era fee pool instead). There is
 * no fee recipient parameter: spends are accepted only unsigned. `changeCommitment` is
 * the change note's `0x` commitment, omitted or all-zero for a total unshield, with
 * `changeEncryptedMemo` its 180-byte memo so a scan recovers it. `circuitVersion` is
 * the version the spent note was created under, verified against that version's key.
 */
export type UnshieldParams = {
    proof: Uint8Array;
    merkleRoot: string;
    nullifier: string;
    assetId: number;
    amount: bigint;
    recipientAddress: string;
    fee?: bigint;
    changeCommitment?: string;
    changeEncryptedMemo?: Uint8Array;
    circuitVersion: number;
};
