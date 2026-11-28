import { chacha20poly1305 } from '@noble/ciphers/chacha.js';
import { randomBytes } from '@noble/ciphers/utils.js';
import { packPoint } from '@zk-kit/baby-jubjub';
import { unpackSubgroupViewingKey } from '../../../../foundation/crypto';
import { bigintTo32Le, bytesToBigintLE } from '../../../../foundation/encoding';
import { fastMulBase, secretMulPoint } from '../../../../foundation/crypto/curve';
import { bytesToBjjScalar } from '../../scalar';
import { SLIP_EPH_PK_SIZE, SLIP_NONCE_SUFFIX_SIZE } from '../layout';
import type { PaymentSlipFields } from '../payment-slip-fields';
import { buildSlipNonce } from './build-slip-nonce';
import { deriveSlipKey } from './derive-slip-key';

/**
 * `fields` sealed toward the recipient's packed viewing key, as
 * `ephPk(32) ‖ nonce_suffix(8) ‖ ciphertext ‖ MAC(16)`.
 *
 * A fresh ephemeral per slip, never a caller's: every envelope then encrypts under
 * its own key, so the (key, nonce) pair ChaCha20-Poly1305 needs unique cannot
 * repeat, whatever the 8 random nonce bytes do. A recipient key outside the prime
 * subgroup is refused: a small-order one would make the ECDH secret guessable.
 */
export function sealPaymentSlip(
    recipientIvkPacked: Uint8Array,
    fields: PaymentSlipFields
): Uint8Array {
    if (recipientIvkPacked.length !== 32) {
        throw new Error(
            `PaymentSlip: recipientIvk must be 32 bytes, got ${recipientIvkPacked.length}`
        );
    }
    const ivkPoint = unpackSubgroupViewingKey(bytesToBigintLE(recipientIvkPacked));
    if (!ivkPoint) throw new Error('PaymentSlip: invalid recipient viewing public key');
    const ephSkScalar = bytesToBjjScalar(randomBytes(32));
    const ephPkPacked = bigintTo32Le(packPoint(fastMulBase(ephSkScalar)) as bigint);
    const sharedSecret = bigintTo32Le(secretMulPoint(ivkPoint, ephSkScalar)[0]);
    const suffix = randomBytes(SLIP_NONCE_SUFFIX_SIZE);
    const sealed = chacha20poly1305(deriveSlipKey(sharedSecret), buildSlipNonce(suffix)).encrypt(
        new TextEncoder().encode(JSON.stringify(fields))
    );
    const envelope = new Uint8Array(SLIP_EPH_PK_SIZE + SLIP_NONCE_SUFFIX_SIZE + sealed.length);
    envelope.set(ephPkPacked, 0);
    envelope.set(suffix, SLIP_EPH_PK_SIZE);
    envelope.set(sealed, SLIP_EPH_PK_SIZE + SLIP_NONCE_SUFFIX_SIZE);
    return envelope;
}
