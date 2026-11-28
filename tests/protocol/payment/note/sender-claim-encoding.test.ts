import { describe, expect, it } from 'vitest';
import { BN254_R } from '../../../../src/foundation';
import {
    decodeSenderClaim,
    encodeSenderAddress,
    encodeSenderPseudonym,
    SENDER_PSEUDONYM_MAX,
} from '../../../../src/protocol';

/**
 * A sender claim written and read back: a pseudonym or an owner key with its viewing
 * key's sign round-trips through `decodeSenderClaim`, and anything that is not a valid
 * claim is refused when written.
 */
describe('encodeSenderPseudonym', () => {
    it('round-trips every valid pseudonym', () => {
        for (const name of ['a', 'Alice', 'ORB2026', 'z'.repeat(SENDER_PSEUDONYM_MAX)]) {
            expect(decodeSenderClaim(encodeSenderPseudonym(name))).toEqual({
                kind: 'pseudonym',
                name,
            });
        }
    });

    it('refuses what is not 1 to SENDER_PSEUDONYM_MAX ASCII letters or digits', () => {
        for (const name of [
            '',
            'with space',
            'ñandú',
            'a'.repeat(SENDER_PSEUDONYM_MAX + 1),
            'a\0b',
            'emoji🙂',
        ]) {
            expect(() => encodeSenderPseudonym(name)).toThrow(/pseudonym/);
        }
    });
});

describe('encodeSenderAddress', () => {
    const viewingKey = (signBit: boolean) => {
        const key = new Uint8Array(32).fill(0x11);
        key[31] = signBit ? 0x91 : 0x11;
        return key;
    };

    it('round-trips the owner key and the viewing key’s sign', () => {
        for (const sign of [false, true]) {
            const { sourcePk, viewingKeyY } = encodeSenderAddress(123n, viewingKey(sign));
            expect(decodeSenderClaim(sourcePk)).toEqual({
                kind: 'address',
                ownerPk: 123n,
                viewingKeySign: sign ? 1n : 0n,
            });
            expect(viewingKeyY >> 255n).toBe(0n);
        }
    });

    it('refuses an owner key that is not a non-zero field element, and a short key', () => {
        expect(() => encodeSenderAddress(0n, viewingKey(false))).toThrow(/field element/);
        expect(() => encodeSenderAddress(BN254_R, viewingKey(false))).toThrow(/field element/);
        expect(() => encodeSenderAddress(-1n, viewingKey(false))).toThrow(/field element/);
        expect(() => encodeSenderAddress(1n, new Uint8Array(31))).toThrow(/32 bytes/);
    });
});
