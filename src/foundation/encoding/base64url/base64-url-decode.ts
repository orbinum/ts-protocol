import { BASE64_URL_ALPHABET } from './base64-url-alphabet';

/** Unpadded base64url back to the UTF-8 string it encodes. Throws on a character outside the alphabet. */
export function base64UrlDecode(input: string): string {
    const lookup = new Map([...BASE64_URL_ALPHABET].map((ch, i) => [ch, i]));
    const bytes: number[] = [];
    let buffer = 0;
    let bits = 0;
    for (const ch of input) {
        const value = lookup.get(ch);
        if (value === undefined) throw new Error(`Invalid base64url character: ${ch}`);
        buffer = (buffer << 6) | value;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((buffer >> bits) & 0xff);
        }
    }
    return new TextDecoder().decode(new Uint8Array(bytes));
}
