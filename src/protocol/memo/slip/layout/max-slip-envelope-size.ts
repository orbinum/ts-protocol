/**
 * Ceiling on a slip envelope, in bytes. A full one is about 624; the cap refuses to
 * let the sender decide how much the recipient decrypts and parses.
 */
export const MAX_SLIP_ENVELOPE_SIZE = 4096;
