const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/**
 * Base64 text decoded to a binary string, as the web's `atob`; throws on invalid
 * base64. As the WHATWG algorithm does, one or two `=` are padding only when the
 * whitespace-free text is a multiple of four long: `Zg=` is invalid, not `Zg`.
 */
export function atob(input: string): string {
    let clean = String(input).replace(/[\t\n\f\r ]+/g, '');
    if (clean.length % 4 === 0) clean = clean.replace(/={1,2}$/, '');
    if (clean.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(clean)) {
        throw new Error('atob: invalid base64');
    }
    let out = '';
    let bits = 0;
    let buffer = 0;
    for (const char of clean) {
        buffer = ((buffer << 6) | ALPHABET.indexOf(char)) & 0xfff;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            out += String.fromCharCode((buffer >> bits) & 0xff);
        }
    }
    return out;
}
