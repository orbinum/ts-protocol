/**
 * A 180-byte encrypted memo (ChaCha20-Poly1305 ECDH): `nonce(12) ‖ ciphertext(136) ‖
 * ephPk(32)`, the ciphertext being the 120-byte plaintext and a 16-byte MAC.
 */
export type Bytes180 = number[];
