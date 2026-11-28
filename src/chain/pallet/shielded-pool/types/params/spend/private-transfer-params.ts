import type { PrivateTransferInput } from './private-transfer-input';
import type { PrivateTransferOutput } from './private-transfer-output';

/**
 * `shieldedPool.privateTransfer`. `merkleRoots` are the roots each input is proven
 * against, in input order: equal for two notes of one tree, different across trees; a
 * dummy input's slot repeats the real root (every root must be known to the chain).
 * `assetId` is a public input of the proof; `fee` defaults to 0n (`input_sum ==
 * output_sum + fee` in the circuit); `circuitVersion` is the version the input notes
 * were created under.
 */
export type PrivateTransferParams = {
    inputs: PrivateTransferInput[];
    outputs: PrivateTransferOutput[];
    proof: Uint8Array;
    merkleRoots: [string, string];
    assetId: number;
    fee?: bigint;
    circuitVersion: number;
};
