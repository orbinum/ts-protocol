/** How many proofs a verification key has checked (`ZkVerifier.VerificationStats`). */
export type ZkVerificationStats = {
    total: number;
    successful: number;
    failed: number;
};
