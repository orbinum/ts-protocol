import { BASE64_URL_ALPHABET } from './base64-url-alphabet';

/**
 * A string's UTF-8 bytes as unpadded base64url, so it survives a URI unescaped.
 * Hand-rolled because `btoa` and `Buffer` do not exist everywhere this runs.
 */
export function base64UrlEncode(input: string): string {
    const bytes = new TextEncoder().encode(input);
    let out = '';
    for (let i = 0; i < bytes.length; i += 3) {
        const a = bytes[i]!;
        const b = bytes[i + 1];
        const c = bytes[i + 2];
        out += BASE64_URL_ALPHABET[a >> 2];
        out += BASE64_URL_ALPHABET[((a & 0x03) << 4) | ((b ?? 0) >> 4)];
        if (b === undefined) break;
        out += BASE64_URL_ALPHABET[((b & 0x0f) << 2) | ((c ?? 0) >> 6)];
        if (c === undefined) break;
        out += BASE64_URL_ALPHABET[c & 0x3f];
    }
    return out;
}
