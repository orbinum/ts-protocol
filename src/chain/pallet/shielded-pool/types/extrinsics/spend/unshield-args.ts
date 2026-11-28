import type { Bytes180, Bytes32 } from '../bytes';

/**
 * Call index 2, `unshield` (unsigned only): withdraws a note to a public account. The
 * fee is embedded in the proof (`note_value == amount + fee + changeValue`) and
 * credited to the block author's validator. `changeCommitment` is all zeros for a total
 * unshield, and otherwise must equal the change note's commitment (enforced by the
 * circuit), with its memo so a scan recovers it.
 */
export type UnshieldArgs = {
    proof: number[];
    merkleRoot: Bytes32;
    nullifier: Bytes32;
    assetId: number;
    amount: bigint;
    recipient: string;
    fee: bigint;
    changeCommitment: Bytes32;
    changeEncryptedMemo?: Bytes180;
    circuitVersion: number;
};
