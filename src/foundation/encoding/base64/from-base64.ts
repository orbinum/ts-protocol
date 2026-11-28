import { BASE64_ALPHABET } from './base64-alphabet';

/**
 * Standard base64 back to bytes. Whitespace is skipped, since base64 in transit is
 * often wrapped; any other character outside the alphabet throws, because decoding it
 * into silent garbage would surface far from the cause.
 */
export function fromBase64(b64: string): Uint8Array {
    const lookup = new Map([...BASE64_ALPHABET].map((ch, i) => [ch, i] as const));
    const bytes: number[] = [];
    let buffer = 0;
    let bits = 0;
    for (const ch of b64) {
        if (ch === '=') break;
        const value = lookup.get(ch);
        if (value === undefined) {
            if (/\s/.test(ch)) continue;
            throw new Error(`Invalid base64 character: ${ch}`);
        }
        buffer = (buffer << 6) | value;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((buffer >> bits) & 0xff);
        }
    }
    return new Uint8Array(bytes);
}
