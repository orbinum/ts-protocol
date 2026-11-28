import { BASE64_URL_ALPHABET } from './base64-url-alphabet';

/**
 * Unpadded base64url back to the UTF-8 string it encodes. Throws on a character
 * outside the alphabet, on a non-canonical spelling (a dangling single character or
 * non-zero unused bits, which would let one value travel under several strings), and
 * on bytes that are not valid UTF-8.
 */
export function base64UrlDecode(input: string): string {
    const lookup = new Map([...BASE64_URL_ALPHABET].map((ch, i) => [ch, i]));
    if (input.length % 4 === 1) throw new Error('Invalid base64url length');
    const bytes: number[] = [];
    let buffer = 0;
    let bits = 0;
    for (const ch of input) {
        const value = lookup.get(ch);
        if (value === undefined) throw new Error(`Invalid base64url character: ${ch}`);
        buffer = ((buffer << 6) | value) & 0xfff;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((buffer >> bits) & 0xff);
        }
    }
    if ((buffer & ((1 << bits) - 1)) !== 0) {
        throw new Error('Invalid base64url: non-zero unused bits');
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(new Uint8Array(bytes));
}
