import { describe, it, expect } from 'vitest';
import { mulPointEscalar, Base8 } from '@zk-kit/baby-jubjub';
import { fastMulBase, fastMulPoint, secretMulPoint } from '../../../src/foundation/crypto/curve';
import { BjjPoint } from '../../../src/foundation/crypto/curve/bjj-point';
import { BABYJUB_SUBORDER, BN254_R } from '../../../src/foundation';

/**
 * bjj-fast — the noble-backed BabyJubJub multiplication MUST be byte-identical
 * to @zk-kit/baby-jubjub's, on which every on-chain memo depends. A mismatch
 * here silently breaks memo decryption — this suite is the contract.
 *
 * Only the primitive equivalence lives here; the key-derivation half of the
 * contract (viewing keys, ownerPk) is custody and is pinned in the wallet SDK.
 */
describe('bjj-fast ≡ zk-kit', () => {
    it('base multiplication matches over a scalar sweep', () => {
        for (let i = 1; i <= 40; i++) {
            const k = (1234567890123456789n * BigInt(i) * 987654321n) % BABYJUB_SUBORDER || 1n;
            expect(fastMulBase(k)).toEqual(mulPointEscalar(Base8, k));
        }
    });

    it('variable-point multiplication matches (the scan ECDH shape)', () => {
        const P = mulPointEscalar(Base8, 424242n);
        for (let i = 1; i <= 40; i++) {
            const k = (998877665544332211n * BigInt(i)) % BABYJUB_SUBORDER || 1n;
            expect(fastMulPoint(P, k)).toEqual(mulPointEscalar(P, k));
        }
    });

    it('edge scalars: 1, suborder-1, multiples of suborder', () => {
        expect(fastMulBase(1n)).toEqual(mulPointEscalar(Base8, 1n));
        expect(fastMulBase(BABYJUB_SUBORDER - 1n)).toEqual(
            mulPointEscalar(Base8, BABYJUB_SUBORDER - 1n)
        );
        expect(fastMulBase(BABYJUB_SUBORDER)).toEqual([0n, 1n]);
    });

    it('over-suborder scalars reduce identically (Base8 has order n)', () => {
        const k = 2n * BABYJUB_SUBORDER + 12345n;
        expect(fastMulBase(k)).toEqual(mulPointEscalar(Base8, k));
        const P = mulPointEscalar(Base8, 777n);
        expect(fastMulPoint(P, k)).toEqual(mulPointEscalar(P, k));
    });

    it('identity point input: [0,1] × k = [0,1]', () => {
        expect(fastMulPoint([0n, 1n], 12345n)).toEqual([0n, 1n]);
    });
});

describe('secretMulPoint ≡ fastMulPoint (same point, constant-time path)', () => {
    it('agrees on random and edge scalars', () => {
        const points = [fastMulBase(7n), fastMulBase(123456789n), Base8 as [bigint, bigint]];
        const scalars = [
            1n,
            2n,
            BABYJUB_SUBORDER - 1n,
            BABYJUB_SUBORDER,
            BABYJUB_SUBORDER + 5n,
            0n,
            0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdn,
        ];
        for (const p of points) {
            for (const s of scalars) {
                expect(secretMulPoint(p, s), `${s}`).toEqual(fastMulPoint(p, s));
            }
        }
    });
});

describe('points a caller chose', () => {
    const order2: [bigint, bigint] = [0n, BN254_R - 1n];
    const mixed = (() => {
        const { x, y } = BjjPoint.fromAffine({ x: Base8[0], y: Base8[1] })
            .add(BjjPoint.fromAffine({ x: order2[0], y: order2[1] }))
            .toAffine();
        return [x, y] as [bigint, bigint];
    })();

    it('secretMulPoint refuses a point off the curve, the identity, small and mixed order', () => {
        for (const p of [
            [1n, 2n] as [bigint, bigint],
            [0n, 1n] as [bigint, bigint],
            order2,
            mixed,
        ]) {
            expect(() => secretMulPoint(p, 12345n)).toThrow();
        }
    });

    it('fastMulPoint refuses a point off the curve', () => {
        expect(() => fastMulPoint([1n, 2n], 12345n)).toThrow();
        expect(fastMulPoint(order2, 2n)).toEqual([0n, 1n]);
    });
});
