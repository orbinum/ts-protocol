import { describe, it, expect } from 'vitest';
import {
    bigintTo32Le,
    bytesToBigintLE,
    bigintTo32Be,
    bigintTo32LeArr,
    leHexToBigint,
} from '../../../src/foundation';

/** Tests for bigintTo32Le, bytesToBigintLE, bigintTo32Be, bigintTo32LeArr and leHexToBigint. */
describe('bigintTo32Le', () => {
    it('encodes 0n as 32 zero bytes', () => {
        expect(bigintTo32Le(0n)).toEqual(new Uint8Array(32));
    });

    it('encodes 1n as [1, 0, 0, ...]', () => {
        const result = bigintTo32Le(1n);
        expect(result[0]).toBe(1);
        expect(result.slice(1)).toEqual(new Uint8Array(31));
    });

    it('encodes 256n as [0, 1, 0, ...]', () => {
        const result = bigintTo32Le(256n);
        expect(result[0]).toBe(0);
        expect(result[1]).toBe(1);
        expect(result.slice(2)).toEqual(new Uint8Array(30));
    });

    it('encodes 0xffn as [0xff, 0, ...]', () => {
        const result = bigintTo32Le(0xffn);
        expect(result[0]).toBe(0xff);
        expect(result.slice(1)).toEqual(new Uint8Array(31));
    });

    it('always returns exactly 32 bytes', () => {
        expect(bigintTo32Le(0n)).toHaveLength(32);
        expect(bigintTo32Le(1n)).toHaveLength(32);
        expect(bigintTo32Le(2n ** 255n)).toHaveLength(32);
    });

    it('roundtrips with bytesToBigintLE', () => {
        const values = [0n, 1n, 255n, 256n, 2n ** 128n, 2n ** 255n - 1n];
        for (const v of values) {
            expect(bytesToBigintLE(bigintTo32Le(v))).toBe(v);
        }
    });
});

describe('bytesToBigintLE', () => {
    it('decodes empty array to 0n', () => {
        expect(bytesToBigintLE(new Uint8Array(0))).toBe(0n);
    });

    it('decodes all-zero bytes to 0n', () => {
        expect(bytesToBigintLE(new Uint8Array(32))).toBe(0n);
    });

    it('decodes [1] to 1n', () => {
        expect(bytesToBigintLE(new Uint8Array([1]))).toBe(1n);
    });

    it('decodes [0, 1] to 256n (little-endian)', () => {
        expect(bytesToBigintLE(new Uint8Array([0, 1]))).toBe(256n);
    });

    it('decodes [0xff] to 255n', () => {
        expect(bytesToBigintLE(new Uint8Array([0xff]))).toBe(255n);
    });

    it('decodes max 32-byte value correctly', () => {
        const max = new Uint8Array(32).fill(0xff);
        expect(bytesToBigintLE(max)).toBe(2n ** 256n - 1n);
    });

    it('roundtrips with bigintTo32Le', () => {
        const values = [0n, 1n, 255n, 256n, 0xdeadbeefn, 2n ** 200n];
        for (const v of values) {
            expect(bytesToBigintLE(bigintTo32Le(v))).toBe(v);
        }
    });
});

describe('bigintTo32Be', () => {
    it('encodes 0n as 32 zero bytes', () => {
        expect(bigintTo32Be(0n)).toEqual(new Uint8Array(32));
    });

    it('encodes 1n as [..., 0, 1] (last byte)', () => {
        const result = bigintTo32Be(1n);
        expect(result[31]).toBe(1);
        expect(result.slice(0, 31)).toEqual(new Uint8Array(31));
    });

    it('encodes 256n as [..., 0, 1, 0] (byte 30 = 1, byte 31 = 0)', () => {
        const result = bigintTo32Be(256n);
        expect(result[31]).toBe(0);
        expect(result[30]).toBe(1);
        expect(result.slice(0, 30)).toEqual(new Uint8Array(30));
    });

    it('encodes 0xffn as [..., 0, 0xff]', () => {
        const result = bigintTo32Be(0xffn);
        expect(result[31]).toBe(0xff);
        expect(result.slice(0, 31)).toEqual(new Uint8Array(31));
    });

    it('always returns exactly 32 bytes', () => {
        expect(bigintTo32Be(0n)).toHaveLength(32);
        expect(bigintTo32Be(1n)).toHaveLength(32);
        expect(bigintTo32Be(2n ** 255n)).toHaveLength(32);
    });

    it('is the byte-reversal of bigintTo32Le', () => {
        const values = [0n, 1n, 255n, 256n, 0xdeadbeefn, 2n ** 200n];
        for (const v of values) {
            const le = bigintTo32Le(v);
            const be = bigintTo32Be(v);
            expect(be).toEqual(le.slice().reverse());
        }
    });

    it('produces correct ABI uint256 encoding for known values', () => {
        const result = bigintTo32Be(1n);
        expect(result[31]).toBe(1);
        expect(result.slice(0, 31).every((b) => b === 0)).toBe(true);
    });
});

describe('bigintTo32LeArr', () => {
    it('returns an array of 32 numbers', () => {
        expect(bigintTo32LeArr(0n)).toHaveLength(32);
        expect(bigintTo32LeArr(1n)).toHaveLength(32);
    });

    it('encodes 0n as 32 zeros', () => {
        expect(bigintTo32LeArr(0n)).toEqual(new Array(32).fill(0));
    });

    it('encodes 1n as [1, 0, 0, ...]', () => {
        const result = bigintTo32LeArr(1n);
        expect(result[0]).toBe(1);
        expect(result.slice(1).every((b) => b === 0)).toBe(true);
    });

    it('encodes 256n as [0, 1, 0, ...]', () => {
        const result = bigintTo32LeArr(256n);
        expect(result[0]).toBe(0);
        expect(result[1]).toBe(1);
        expect(result.slice(2).every((b) => b === 0)).toBe(true);
    });

    it('matches bigintTo32Le byte by byte', () => {
        const values = [0n, 1n, 255n, 0xdeadbeefn, 2n ** 200n];
        for (const v of values) {
            const arr = bigintTo32LeArr(v);
            const u8 = bigintTo32Le(v);
            expect(arr).toEqual(Array.from(u8));
        }
    });
});

describe('leHexToBigint', () => {
    const le32 = (...head: number[]) =>
        '0x' +
        [...head, ...Array(32 - head.length).fill(0)]
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');

    it('decodes 32 little-endian bytes, with or without 0x', () => {
        expect(leHexToBigint(le32())).toBe(0n);
        expect(leHexToBigint(le32().slice(2))).toBe(0n);
        expect(leHexToBigint(le32(1))).toBe(1n);
        expect(leHexToBigint(le32(0, 1))).toBe(256n);
    });

    it('refuses any length but 32 bytes', () => {
        expect(() => leHexToBigint('0x01')).toThrow(/32 bytes/);
        expect(() => leHexToBigint(le32() + '00')).toThrow(/32 bytes/);
        expect(() => leHexToBigint('0x')).toThrow(/32 bytes/);
    });

    it('roundtrips with bigintTo32Le via hex', () => {
        const values = [0n, 1n, 255n, 256n, 0xdeadbeefn, 2n ** 200n];
        for (const v of values) {
            const bytes = bigintTo32Le(v);
            const hex =
                '0x' +
                Array.from(bytes)
                    .map((b) => b.toString(16).padStart(2, '0'))
                    .join('');
            expect(leHexToBigint(hex)).toBe(v);
        }
    });
});
