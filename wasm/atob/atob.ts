const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

/** Base64 text decoded to a binary string, as the web's `atob`; throws on invalid base64. */
export function atob(input: string): string {
    const clean = String(input)
        .replace(/[\t\n\f\r ]+/g, '')
        .replace(/={1,2}$/, '');
    if (clean.length % 4 === 1 || /[^A-Za-z0-9+/]/.test(clean)) {
        throw new Error('atob: invalid base64');
    }
    let out = '';
    let bits = 0;
    let buffer = 0;
    for (const char of clean) {
        buffer = (buffer << 6) | ALPHABET.indexOf(char);
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            out += String.fromCharCode((buffer >> bits) & 0xff);
        }
    }
    return out;
}
