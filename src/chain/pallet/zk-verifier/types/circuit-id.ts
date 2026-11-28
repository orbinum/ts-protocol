/**
 * The circuits the chain verifies, as a constant and as the on-chain `u32` newtype.
 * Values MUST match the node's `CircuitId` constants
 * (`node/frame/zk-verifier/src/types.rs`), and ids are never reused: `Transfer` (1) the
 * 2-in-2-out private transfer, `Unshield` (2) a withdrawal from the pool, `Shield` (3)
 * a deposit into it.
 */
export const CircuitId = {
    Transfer: 1,
    Unshield: 2,
    Shield: 3,
} as const;
export type CircuitId = (typeof CircuitId)[keyof typeof CircuitId];
