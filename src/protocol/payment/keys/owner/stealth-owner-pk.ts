import { addPoint, Base8, mulPointEscalar } from '@zk-kit/baby-jubjub';
import { stealthScalar } from './stealth-scalar';

/** The stealth owner key a payment to `ownerPk` (at `point`) carries, from its memo's shared secret. */
export function stealthOwnerPk(
    sharedSecret: Uint8Array,
    ownerPk: bigint,
    point: [bigint, bigint]
): bigint {
    return addPoint(mulPointEscalar(Base8, stealthScalar(sharedSecret, ownerPk)), point)[0];
}
