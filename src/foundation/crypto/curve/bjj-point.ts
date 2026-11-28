import { edwards } from '@noble/curves/abstract/edwards.js';
import { BN254_R } from '../field/bn254-r';
import { BABYJUB_SUBORDER } from '../field/babyjub-suborder';

/**
 * BabyJubJub on @noble/curves, about an order of magnitude faster than @zk-kit's
 * double-and-add on the same curve. Multiplication only: point packing stays on
 * @zk-kit, whose packed format is the on-chain memo format. Results are
 * byte-identical to @zk-kit's.
 */
export const BjjPoint = edwards({
    p: BN254_R,
    n: BABYJUB_SUBORDER,
    h: 8n,
    a: 168700n,
    d: 168696n,
    Gx: 5299619240641551281634865583518297030282874472190772894086521144482721001553n,
    Gy: 16950150798460657717958625567821834550301663161624707787222815936182638968203n,
});
