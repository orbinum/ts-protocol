/** Throws, naming `field`, unless `proof` is non-empty bytes. */
export function assertProof(proof: Uint8Array, field: string): void {
    if (!(proof instanceof Uint8Array) || proof.length === 0) {
        throw new Error(`${field}: expected proof bytes, got none`);
    }
}
