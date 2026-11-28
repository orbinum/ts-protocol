/**
 * What a payment verifier needs: the recipient's 32-byte `viewingSecretKey` (ivsk)
 * and owner key `ownerPk` (BabyJubJub Ax, public: it is in their address).
 */
export interface PaymentViewingKey {
    viewingSecretKey: Uint8Array;
    ownerPk: bigint;
}
