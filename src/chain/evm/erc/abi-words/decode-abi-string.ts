/** An ABI-encoded `string` return value; empty on malformed data. */
export function decodeAbiString(hex: string | null | undefined): string {
    if (!hex || hex === '0x') return '';
    const data = hex.startsWith('0x') ? hex.slice(2) : hex;
    if (data.length < 128) return '';
    const length = parseInt(data.slice(64, 128), 16);
    if (!length || Number.isNaN(length)) return '';
    const body = data.slice(128, 128 + length * 2);
    const bytes = new Uint8Array(body.match(/../g)?.map((b) => parseInt(b, 16)) ?? []);
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes).replace(/\0/g, '');
}
