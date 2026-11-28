import { poseidon2 } from 'poseidon-lite/poseidon2';

/** The pallet's node hash, `H(left, right)`: circom Poseidon(2). */
export const hashPair = (left: bigint, right: bigint): bigint => poseidon2([left, right]);
